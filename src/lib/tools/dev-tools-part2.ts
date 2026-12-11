// Pure domain logic for Wave 11 Developer Tools Part 2

import { decodeUlid } from "@/lib/tools/dev-tools"

const encoder = new TextEncoder()
const decoder = new TextDecoder()

// ─── 1. Responsive Font Checker ─────────────────────────────────────────────

export const FONT_BREAKPOINTS = [
  320, 375, 640, 768, 1024, 1280, 1440, 1920,
] as const

function evalLengthToken(
  token: string,
  viewportWidth: number,
  viewportHeight: number,
  rootPx: number
): number | null {
  const clean = token.trim()
  if (!clean) return null

  // Handle simple linear sum inside calc() or bare expressions: a + b - c
  const splitParts = clean
    .replace(/\s*([+-])\s*/g, " $1")
    .trim()
    .split(/\s+/)

  if (splitParts.length > 1) {
    let total = 0
    for (const part of splitParts) {
      const val = evalSingleUnit(part, viewportWidth, viewportHeight, rootPx)
      if (val === null) return null
      total += val
    }
    return total
  }

  return evalSingleUnit(clean, viewportWidth, viewportHeight, rootPx)
}

function evalSingleUnit(
  unitExpr: string,
  vw: number,
  vh: number,
  rootPx: number
): number | null {
  const m = unitExpr
    .trim()
    .match(/^([+-]?(?:\d+\.?\d*|\.\d+))(px|rem|em|vw|vh|%)$/i)
  if (!m) {
    const plain = Number(unitExpr)
    return Number.isFinite(plain) ? plain : null
  }
  const n = Number(m[1])
  switch (m[2].toLowerCase()) {
    case "px":
      return n
    case "rem":
    case "em":
      return n * rootPx
    case "vw":
      return (n / 100) * vw
    case "vh":
      return (n / 100) * vh
    case "%":
      return (n / 100) * rootPx
    default:
      return null
  }
}

function splitTopArgs(inside: string): string[] {
  const args: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < inside.length; i++) {
    const ch = inside[i]
    if (ch === "(") depth++
    else if (ch === ")") depth = Math.max(0, depth - 1)
    else if (ch === "," && depth === 0) {
      args.push(inside.slice(start, i).trim())
      start = i + 1
    }
  }
  args.push(inside.slice(start).trim())
  return args
}

export function evaluateCssFontSize(
  expr: string,
  viewportWidth: number,
  rootPx = 16,
  viewportHeight = 900
): number | null {
  const s = expr.trim()
  if (!s) return null

  const fnMatch = s.match(/^(clamp|min|max|calc)\(([\s\S]*)\)$/i)
  if (fnMatch) {
    const fn = fnMatch[1].toLowerCase()
    const inner = fnMatch[2]
    if (fn === "calc") {
      return evalLengthToken(inner, viewportWidth, viewportHeight, rootPx)
    }
    const args = splitTopArgs(inner).map((a) =>
      evaluateCssFontSize(a, viewportWidth, rootPx, viewportHeight)
    )
    if (args.some((v) => v === null)) return null
    const nums = args as number[]
    if (fn === "min") return Math.min(...nums)
    if (fn === "max") return Math.max(...nums)
    if (fn === "clamp" && nums.length === 3) {
      return Math.min(nums[2], Math.max(nums[0], nums[1]))
    }
    return null
  }

  return evalLengthToken(s, viewportWidth, viewportHeight, rootPx)
}

export interface ResponsiveBreakpointRow {
  viewport: number
  label: string
  px: number
  rem: number
  warning?: string
}

export function buildResponsiveFontTable(
  expr: string,
  rootPx = 16
): { rows: ResponsiveBreakpointRow[]; isFluid: boolean; error?: string } {
  const cleanRoot = Math.max(8, Math.min(32, rootPx || 16))
  const labels: Record<number, string> = {
    320: "Small Mobile",
    375: "Mobile",
    640: "Large Phone",
    768: "Tablet",
    1024: "Small Laptop",
    1280: "Desktop",
    1440: "Wide Desktop",
    1920: "Full HD",
  }

  const rows: ResponsiveBreakpointRow[] = []
  for (const vp of FONT_BREAKPOINTS) {
    const computed = evaluateCssFontSize(expr, vp, cleanRoot)
    if (computed === null || !Number.isFinite(computed)) {
      return {
        rows: [],
        isFluid: false,
        error:
          "Unsupported CSS size expression (try 16px, 1.25rem, or clamp(1rem, 2.5vw, 2rem))",
      }
    }
    const px = Math.round(computed * 100) / 100
    const rem = Math.round((px / cleanRoot) * 1000) / 1000
    let warning: string | undefined
    if (px < 12) warning = "Below 12px readability threshold"
    else if (px < 16) warning = "Small for body copy on touchscreens (< 16px)"

    rows.push({
      viewport: vp,
      label: labels[vp] ?? `${vp}px`,
      px,
      rem,
      warning,
    })
  }

  const minPx = rows[0]?.px ?? 0
  const maxPx = rows[rows.length - 1]?.px ?? 0
  return { rows, isFluid: Math.abs(maxPx - minPx) > 0.1 }
}

// ─── 2. Data URL Generator ──────────────────────────────────────────────────

function bytesToBase64(bytes: Uint8Array): string {
  let bin = ""
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(bin)
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i)
  }
  return out
}

export function encodeDataUrl(
  text: string,
  mime = "text/plain",
  asBase64 = true
): { dataUrl: string; byteLength: number } {
  const safeMime = mime.trim() || "text/plain"
  const bytes = encoder.encode(text)
  const dataUrl = asBase64
    ? `data:${safeMime};base64,${bytesToBase64(bytes)}`
    : `data:${safeMime};charset=utf-8,${encodeURIComponent(text)}`
  return { dataUrl, byteLength: bytes.length }
}

export function parseDataUrl(uri: string): {
  valid: boolean
  mime: string
  isBase64: boolean
  byteLength: number
  text: string
  error?: string
} {
  const trimmed = uri.trim()
  if (!trimmed.startsWith("data:")) {
    return {
      valid: false,
      mime: "",
      isBase64: false,
      byteLength: 0,
      text: "",
      error: "Input must start with 'data:'",
    }
  }
  const comma = trimmed.indexOf(",")
  if (comma === -1) {
    return {
      valid: false,
      mime: "",
      isBase64: false,
      byteLength: 0,
      text: "",
      error: "Data URL is missing the ',' payload separator",
    }
  }

  const meta = trimmed.slice(5, comma)
  const payload = trimmed.slice(comma + 1)
  const isBase64 = /;base64$/i.test(meta)
  const mimePart = meta.replace(/;base64$/i, "").replace(/;charset=[^;]+/gi, "")
  const mime = mimePart || "text/plain"

  try {
    if (isBase64) {
      const bytes = base64ToBytes(payload.replace(/\s+/g, ""))
      return {
        valid: true,
        mime,
        isBase64: true,
        byteLength: bytes.length,
        text: decoder.decode(bytes),
      }
    }
    const decodedText = decodeURIComponent(payload)
    return {
      valid: true,
      mime,
      isBase64: false,
      byteLength: encoder.encode(decodedText).length,
      text: decodedText,
    }
  } catch {
    return {
      valid: false,
      mime,
      isBase64,
      byteLength: 0,
      text: "",
      error: "Failed to decode Data URL payload",
    }
  }
}

// ─── 3. HTML <-> JSX Converter ──────────────────────────────────────────────

const HTML_TO_JSX_ATTRS: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  contenteditable: "contentEditable",
  crossorigin: "crossOrigin",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  novalidate: "noValidate",
  onclick: "onClick",
  onchange: "onChange",
  onsubmit: "onSubmit",
  oninput: "onInput",
}

const VOID_TAGS = [
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]

function cssPropToCamel(prop: string): string {
  return prop.trim().replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())
}

function camelToKebab(prop: string): string {
  return prop.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()
}

export function htmlToJsx(html: string): string {
  if (!html.trim()) return ""

  let out = html.replace(/<!--([\s\S]*?)-->/g, "{/*$1*/}")

  out = out.replace(/\sstyle="([^"]*)"/gi, (_, raw: string) => {
    const entries = raw
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((decl) => {
        const idx = decl.indexOf(":")
        if (idx === -1) return ""
        const k = cssPropToCamel(decl.slice(0, idx))
        const v = decl
          .slice(idx + 1)
          .trim()
          .replace(/"/g, "'")
        return `${k}: "${v}"`
      })
      .filter(Boolean)
    return entries.length ? ` style={{ ${entries.join(", ")} }}` : ""
  })

  for (const [k, v] of Object.entries(HTML_TO_JSX_ATTRS)) {
    const re = new RegExp(`(\\s)${k}(?=[=\\s>])`, "gi")
    out = out.replace(re, `$1${v}`)
  }

  const voidRe = new RegExp(`<(${VOID_TAGS.join("|")})([^>]*?)(?<!/)>`, "gi")
  out = out.replace(voidRe, "<$1$2 />")

  return out
}

export function jsxToHtml(jsx: string): string {
  if (!jsx.trim()) return ""

  let out = jsx.replace(/\{\/\*([\s\S]*?)\*\/\}/g, "<!--$1-->")

  out = out.replace(/\sstyle=\{\{([\s\S]*?)\}\}/g, (_, body: string) => {
    const decls = body
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((pair) => {
        const idx = pair.indexOf(":")
        if (idx === -1) return ""
        const prop = camelToKebab(
          pair.slice(0, idx).trim().replace(/['"]/g, "")
        )
        const val = pair
          .slice(idx + 1)
          .trim()
          .replace(/^['"]|['"]$/g, "")
        return `${prop}: ${val}`
      })
      .filter(Boolean)
    return decls.length ? ` style="${decls.join("; ")}"` : ""
  })

  for (const [htmlAttr, jsxAttr] of Object.entries(HTML_TO_JSX_ATTRS)) {
    const re = new RegExp(`(\\s)${jsxAttr}(?=[=\\s>])`, "g")
    out = out.replace(re, `$1${htmlAttr}`)
  }

  return out
}

// ─── 4. HTML Previewer ──────────────────────────────────────────────────────

export function buildSandboxedHtmlDoc(html: string, css = "", js = ""): string {
  const safeJs = js.trim() ? `<script>\n${js}\n<\/script>` : ""
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
${css}
</style>
</head>
<body>
${html}
${safeJs}
</body>
</html>`
}

// ─── 5. PHP Serialize / Unserialize ─────────────────────────────────────────

export function phpSerialize(value: unknown): string {
  if (value === null || value === undefined) return "N;"
  if (typeof value === "boolean") return `b:${value ? 1 : 0};`
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "d:0;"
    return Number.isInteger(value) ? `i:${value};` : `d:${value};`
  }
  if (typeof value === "string") {
    const byteLen = encoder.encode(value).length
    return `s:${byteLen}:"${value}";`
  }
  if (Array.isArray(value)) {
    const entries = value
      .map((item, idx) => `${phpSerialize(idx)}${phpSerialize(item)}`)
      .join("")
    return `a:${value.length}:{${entries}}`
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>
    const className = obj.__php_class
    const keys = Object.keys(obj).filter((k) => k !== "__php_class")
    const entries = keys
      .map((k) => {
        const numericKey = /^\d+$/.test(k) ? Number(k) : k
        return `${phpSerialize(numericKey)}${phpSerialize(obj[k])}`
      })
      .join("")
    if (typeof className === "string" && className.trim()) {
      const nameBytes = encoder.encode(className).length
      return `O:${nameBytes}:"${className}":${keys.length}:{${entries}}`
    }
    return `a:${keys.length}:{${entries}}`
  }
  return "N;"
}

export function phpUnserialize(input: string): unknown {
  const utf8 = encoder.encode(input.trim())
  const state = { pos: 0 }

  const readUntil = (charCode: number): string => {
    const start = state.pos
    while (state.pos < utf8.length && utf8[state.pos] !== charCode) {
      state.pos++
    }
    if (state.pos >= utf8.length) {
      throw new Error(
        `Unexpected end of serialized PHP stream at offset ${start}`
      )
    }
    const slice = decoder.decode(utf8.subarray(start, state.pos))
    state.pos++ // skip delimiter
    return slice
  }

  const expectChar = (expected: string) => {
    const code = expected.charCodeAt(0)
    if (utf8[state.pos] !== code) {
      throw new Error(`Expected '${expected}' at byte offset ${state.pos}`)
    }
    state.pos++
  }

  const readPhpString = (): string => {
    const lenStr = readUntil(":".charCodeAt(0))
    const byteLen = Number(lenStr)
    if (!Number.isInteger(byteLen) || byteLen < 0) {
      throw new Error(`Invalid PHP string byte length '${lenStr}'`)
    }
    expectChar('"')
    if (state.pos + byteLen > utf8.length) {
      throw new Error("String byte length exceeds input buffer")
    }
    const text = decoder.decode(utf8.subarray(state.pos, state.pos + byteLen))
    state.pos += byteLen
    expectChar('"')
    return text
  }

  const parseValue = (): unknown => {
    if (state.pos >= utf8.length) {
      throw new Error("Unexpected end of input")
    }
    const type = String.fromCharCode(utf8[state.pos++])

    if (type === "N") {
      expectChar(";")
      return null
    }
    expectChar(":")

    if (type === "b") {
      const val = readUntil(";".charCodeAt(0))
      return val === "1"
    }
    if (type === "i") {
      const val = readUntil(";".charCodeAt(0))
      const n = Number(val)
      if (!Number.isFinite(n)) throw new Error(`Invalid integer '${val}'`)
      return n
    }
    if (type === "d") {
      const val = readUntil(";".charCodeAt(0))
      const n = Number(val)
      if (!Number.isFinite(n)) throw new Error(`Invalid double '${val}'`)
      return n
    }
    if (type === "s") {
      const text = readPhpString()
      expectChar(";")
      return text
    }
    if (type === "a") {
      const countStr = readUntil(":".charCodeAt(0))
      const count = Number(countStr)
      if (!Number.isInteger(count) || count < 0) {
        throw new Error(`Invalid array length '${countStr}'`)
      }
      expectChar("{")
      const entries: Array<[string | number, unknown]> = []
      let isSeq = true
      for (let i = 0; i < count; i++) {
        const key = parseValue()
        const val = parseValue()
        if (key !== i) isSeq = false
        entries.push([
          typeof key === "number" || typeof key === "string"
            ? key
            : String(key),
          val,
        ])
      }
      expectChar("}")
      if (isSeq) {
        return entries.map(([, v]) => v)
      }
      const obj: Record<string, unknown> = {}
      for (const [k, v] of entries) {
        obj[String(k)] = v
      }
      return obj
    }
    if (type === "O") {
      const className = readPhpString()
      expectChar(":")
      const countStr = readUntil(":".charCodeAt(0))
      const count = Number(countStr)
      expectChar("{")
      const obj: Record<string, unknown> = { __php_class: className }
      for (let i = 0; i < count; i++) {
        const key = String(parseValue())
        const val = parseValue()
        obj[key] = val
      }
      expectChar("}")
      return obj
    }

    throw new Error(`Unsupported PHP serialized type tag '${type}'`)
  }

  return parseValue()
}

// ─── 6. SCSS Formatter ──────────────────────────────────────────────────────

export function formatScssSource(
  scss: string,
  opts: { indentSize?: 2 | 4 | "tab"; minify?: boolean } = {}
): string {
  const trimmed = scss.trim()
  if (!trimmed) return ""

  if (opts.minify) {
    // Preserve strings & URLs while stripping // and /* */ comments outside quotes
    let out = ""
    let inStr: string | null = null
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i]
      const next = trimmed[i + 1]
      if (inStr) {
        out += ch
        if (ch === inStr && trimmed[i - 1] !== "\\") inStr = null
        continue
      }
      if (ch === '"' || ch === "'") {
        inStr = ch
        out += ch
        continue
      }
      if (ch === "/" && next === "*") {
        const end = trimmed.indexOf("*/", i + 2)
        i = end === -1 ? trimmed.length : end + 1
        continue
      }
      if (ch === "/" && next === "/") {
        const end = trimmed.indexOf("\n", i + 2)
        i = end === -1 ? trimmed.length : end
        continue
      }
      out += ch
    }
    return out
      .replace(/\s+/g, " ")
      .replace(/\s*([{}:;,])\s*/g, "$1")
      .replace(/;}/g, "}")
      .trim()
  }

  const unit =
    opts.indentSize === "tab" ? "\t" : " ".repeat(opts.indentSize ?? 2)
  const lines: string[] = []
  let depth = 0
  let buf = ""
  let inStr: string | null = null
  let inParen = 0

  const flush = () => {
    const clean = buf.replace(/\s+/g, " ").trim()
    if (clean) lines.push(`${unit.repeat(depth)}${clean}`)
    buf = ""
  }

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]
    const next = trimmed[i + 1]

    if (inStr) {
      buf += ch
      if (ch === inStr && trimmed[i - 1] !== "\\") inStr = null
      continue
    }

    if (ch === '"' || ch === "'") {
      inStr = ch
      buf += ch
      continue
    }

    if (ch === "(") {
      inParen++
      buf += ch
      continue
    }
    if (ch === ")") {
      inParen = Math.max(0, inParen - 1)
      buf += ch
      continue
    }

    if (ch === "/" && next === "/") {
      flush()
      const end = trimmed.indexOf("\n", i + 2)
      const comment = end === -1 ? trimmed.slice(i) : trimmed.slice(i, end)
      lines.push(`${unit.repeat(depth)}${comment.trim()}`)
      i = end === -1 ? trimmed.length : end
      continue
    }

    if (ch === "/" && next === "*") {
      flush()
      const end = trimmed.indexOf("*/", i + 2)
      const comment = end === -1 ? trimmed.slice(i) : trimmed.slice(i, end + 2)
      lines.push(`${unit.repeat(depth)}${comment.trim()}`)
      i = end === -1 ? trimmed.length : end + 1
      continue
    }

    if (ch === "{" && inParen === 0) {
      const header = buf.replace(/\s+/g, " ").trim()
      buf = ""
      lines.push(`${unit.repeat(depth)}${header ? `${header} {` : "{"}`)
      depth++
      continue
    }

    if (ch === "}" && inParen === 0) {
      flush()
      depth = Math.max(0, depth - 1)
      lines.push(`${unit.repeat(depth)}}`)
      continue
    }

    if (ch === ";" && inParen === 0) {
      buf += ";"
      flush()
      continue
    }

    buf += ch === "\n" || ch === "\r" || ch === "\t" ? " " : ch
  }

  flush()
  return lines.join("\n")
}

// ─── 7. Semver Calculator ───────────────────────────────────────────────────

export interface ParsedSemver {
  major: number
  minor: number
  patch: number
  prerelease: Array<string | number>
  build: string[]
  raw: string
  formatted: string
}

const SEMVER_RE =
  /^[vV=]?\s*(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/

export function parseSemver(input: string): ParsedSemver | null {
  const m = input.trim().match(SEMVER_RE)
  if (!m) return null
  const major = Number(m[1])
  const minor = Number(m[2])
  const patch = Number(m[3])
  const prerelease = m[4]
    ? m[4].split(".").map((id) => (/^\d+$/.test(id) ? Number(id) : id))
    : []
  const build = m[5] ? m[5].split(".") : []
  const formatted = `${major}.${minor}.${patch}${prerelease.length ? `-${prerelease.join(".")}` : ""}`
  return {
    major,
    minor,
    patch,
    prerelease,
    build,
    raw: input.trim(),
    formatted,
  }
}

export function compareSemver(aStr: string, bStr: string): number {
  const a = parseSemver(aStr)
  const b = parseSemver(bStr)
  if (!a || !b)
    throw new Error("Both versions must be valid SemVer 2.0.0 strings")

  if (a.major !== b.major) return a.major > b.major ? 1 : -1
  if (a.minor !== b.minor) return a.minor > b.minor ? 1 : -1
  if (a.patch !== b.patch) return a.patch > b.patch ? 1 : -1

  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0
  if (a.prerelease.length === 0) return 1
  if (b.prerelease.length === 0) return -1

  const maxLen = Math.max(a.prerelease.length, b.prerelease.length)
  for (let i = 0; i < maxLen; i++) {
    const ai = a.prerelease[i]
    const bi = b.prerelease[i]
    if (ai === undefined) return -1
    if (bi === undefined) return 1
    if (ai === bi) continue
    const aNum = typeof ai === "number"
    const bNum = typeof bi === "number"
    if (aNum && bNum) return ai > bi ? 1 : -1
    if (aNum) return -1
    if (bNum) return 1
    return String(ai) > String(bi) ? 1 : -1
  }
  return 0
}

export type SemverBumpType =
  | "major"
  | "minor"
  | "patch"
  | "premajor"
  | "preminor"
  | "prepatch"
  | "prerelease"

export function bumpSemver(
  version: string,
  release: SemverBumpType,
  preid = "beta"
): string | null {
  const v = parseSemver(version)
  if (!v) return null
  const tag = preid.trim() || "beta"

  switch (release) {
    case "major":
      return `${v.prerelease.length && v.minor === 0 && v.patch === 0 ? v.major : v.major + 1}.0.0`
    case "minor":
      return `${v.major}.${v.prerelease.length && v.patch === 0 ? v.minor : v.minor + 1}.0`
    case "patch":
      return v.prerelease.length
        ? `${v.major}.${v.minor}.${v.patch}`
        : `${v.major}.${v.minor}.${v.patch + 1}`
    case "premajor":
      return `${v.major + 1}.0.0-${tag}.0`
    case "preminor":
      return `${v.major}.${v.minor + 1}.0-${tag}.0`
    case "prepatch":
      return `${v.major}.${v.minor}.${v.patch + 1}-${tag}.0`
    case "prerelease": {
      if (v.prerelease.length === 0) {
        return `${v.major}.${v.minor}.${v.patch + 1}-${tag}.0`
      }
      const next = v.prerelease.slice()
      const last = next[next.length - 1]
      if (typeof last === "number") {
        next[next.length - 1] = last + 1
      } else {
        next.push(0)
      }
      return `${v.major}.${v.minor}.${v.patch}-${next.join(".")}`
    }
  }
}

function matchSingleComparator(ver: ParsedSemver, comp: string): boolean {
  const c = comp.trim()
  if (!c || c === "*" || c.toLowerCase() === "x") return true

  if (c.startsWith("^")) {
    const base = parseSemver(c.slice(1))
    if (!base) return false
    const lowerOk = compareSemver(ver.formatted, base.formatted) >= 0
    if (!lowerOk) return false
    if (base.major > 0) return ver.major === base.major
    if (base.minor > 0) return ver.major === 0 && ver.minor === base.minor
    return ver.major === 0 && ver.minor === 0 && ver.patch === base.patch
  }

  if (c.startsWith("~")) {
    const base = parseSemver(c.slice(1))
    if (!base) return false
    return (
      compareSemver(ver.formatted, base.formatted) >= 0 &&
      ver.major === base.major &&
      ver.minor === base.minor
    )
  }

  const opMatch = c.match(/^(>=|<=|>|<|=)\s*(.+)$/)
  if (opMatch) {
    const cmp = compareSemver(ver.formatted, opMatch[2])
    switch (opMatch[1]) {
      case ">=":
        return cmp >= 0
      case "<=":
        return cmp <= 0
      case ">":
        return cmp > 0
      case "<":
        return cmp < 0
      case "=":
        return cmp === 0
    }
  }

  // Partial or wildcard match like 1.x or 1.2
  const wild = c.match(
    /^[vV]?(0|[1-9]\d*)(?:\.(0|[1-9]\d*|[xX*]))?(?:\.(0|[1-9]\d*|[xX*]))?$/
  )
  if (wild) {
    const maj = Number(wild[1])
    if (ver.major !== maj) return false
    if (
      wild[2] !== undefined &&
      !/^[xX*]$/.test(wild[2]) &&
      ver.minor !== Number(wild[2])
    ) {
      return false
    }
    if (
      wild[3] !== undefined &&
      !/^[xX*]$/.test(wild[3]) &&
      ver.patch !== Number(wild[3])
    ) {
      return false
    }
    return true
  }

  const exact = parseSemver(c)
  return exact ? compareSemver(ver.formatted, exact.formatted) === 0 : false
}

export function satisfiesSemverRange(version: string, range: string): boolean {
  const ver = parseSemver(version)
  if (!ver) return false
  const clauses = range
    .split("||")
    .map((r) => r.trim())
    .filter(Boolean)
  if (clauses.length === 0) return false

  return clauses.some((clause) => {
    const hyphen = clause.match(/^(.+?)\s+-\s+(.+?)$/)
    if (hyphen) {
      return (
        matchSingleComparator(ver, `>=${hyphen[1].trim()}`) &&
        matchSingleComparator(ver, `<=${hyphen[2].trim()}`)
      )
    }
    const tokens = clause.split(/\s+/).filter(Boolean)
    return tokens.every((tok) => matchSingleComparator(ver, tok))
  })
}

// ─── 8. UID / ULID Decoder ──────────────────────────────────────────────────

export interface DecodedUniversalId {
  kind: "UUID" | "ULID" | "MongoDB ObjectId" | "Snowflake ID" | "Unknown"
  valid: boolean
  canonical: string
  version?: string
  variant?: string
  timestampMs?: number
  isoDate?: string
  details: Array<{ label: string; value: string }>
  error?: string
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const OBJECTID_RE = /^[0-9a-f]{24}$/i
const SNOWFLAKE_RE = /^\d{15,20}$/

export function decodeUniversalId(
  raw: string,
  snowflakeEpochMs = 1420070400000 // Discord default; Twitter is 1288834974657
): DecodedUniversalId {
  const trimmed = raw.trim()
  if (!trimmed) {
    return {
      kind: "Unknown",
      valid: false,
      canonical: "",
      details: [],
      error: "Paste a UUID, ULID, MongoDB ObjectId, or 64-bit Snowflake ID",
    }
  }

  if (UUID_RE.test(trimmed)) {
    const clean = trimmed.toLowerCase()
    const versionNibble = clean[14]
    const variantByte = parseInt(clean.slice(19, 21), 16)
    const variant =
      (variantByte & 0x80) === 0
        ? "NCS backward compatible"
        : (variantByte & 0xc0) === 0x80
          ? "RFC 4122 / RFC 9562"
          : (variantByte & 0xe0) === 0xc0
            ? "Microsoft GUID"
            : "Future reserved"

    const details: Array<{ label: string; value: string }> = [
      { label: "Version", value: `UUID v${versionNibble}` },
      { label: "Variant", value: variant },
      { label: "Hex (no dashes)", value: clean.replace(/-/g, "") },
    ]

    let timestampMs: number | undefined
    let isoDate: string | undefined

    if (versionNibble === "7") {
      // First 48 bits (12 hex chars) are Unix epoch milliseconds
      const msHex = clean.replace(/-/g, "").slice(0, 12)
      timestampMs = parseInt(msHex, 16)
      isoDate = new Date(timestampMs).toISOString()
      details.push({ label: "Embedded Timestamp", value: isoDate })
    } else if (versionNibble === "1") {
      // RFC 4122 v1 time: time_low (0..8) + time_mid (9..13) + time_hi (15..18)
      const parts = clean.split("-")
      const ticks = BigInt(`0x${parts[2].slice(1)}${parts[1]}${parts[0]}`)
      const gregOffset = BigInt("122192928000000000")
      const tenThousand = BigInt(10000)
      timestampMs = Number((ticks - gregOffset) / tenThousand)
      if (Number.isFinite(timestampMs)) {
        isoDate = new Date(timestampMs).toISOString()
        details.push({ label: "Gregorian Time", value: isoDate })
      }
    }

    return {
      kind: "UUID",
      valid: true,
      canonical: clean,
      version: `v${versionNibble}`,
      variant,
      timestampMs,
      isoDate,
      details,
    }
  }

  if (trimmed.length === 26) {
    const ulid = decodeUlid(trimmed)
    if (ulid.valid && ulid.timestampMs !== undefined) {
      return {
        kind: "ULID",
        valid: true,
        canonical: ulid.normalized,
        timestampMs: ulid.timestampMs,
        isoDate: ulid.isoDate,
        details: [
          { label: "UTC Timestamp", value: ulid.isoDate ?? "" },
          { label: "Epoch (ms)", value: String(ulid.timestampMs) },
          { label: "80-bit Randomness", value: ulid.randomPart ?? "" },
        ],
      }
    }
  }

  if (OBJECTID_RE.test(trimmed)) {
    const lower = trimmed.toLowerCase()
    const seconds = parseInt(lower.slice(0, 8), 16)
    const timestampMs = seconds * 1000
    const isoDate = new Date(timestampMs).toISOString()
    return {
      kind: "MongoDB ObjectId",
      valid: true,
      canonical: lower,
      timestampMs,
      isoDate,
      details: [
        { label: "UTC Timestamp", value: isoDate },
        { label: "Random Value (5 bytes)", value: lower.slice(8, 18) },
        {
          label: "Counter (3 bytes)",
          value: String(parseInt(lower.slice(18, 24), 16)),
        },
      ],
    }
  }

  if (SNOWFLAKE_RE.test(trimmed)) {
    const id = BigInt(trimmed)
    const shift22 = BigInt(22)
    const workerMask = BigInt(0x1f)
    const seqMask = BigInt(0xfff)
    const deltaMs = Number(id >> shift22)
    const timestampMs = deltaMs + snowflakeEpochMs
    const isoDate = new Date(timestampMs).toISOString()
    const workerId = Number((id >> BigInt(17)) & workerMask)
    const processId = Number((id >> BigInt(12)) & workerMask)
    const increment = Number(id & seqMask)

    return {
      kind: "Snowflake ID",
      valid: true,
      canonical: trimmed,
      timestampMs,
      isoDate,
      details: [
        { label: "UTC Timestamp", value: isoDate },
        { label: "Worker ID", value: String(workerId) },
        { label: "Process ID", value: String(processId) },
        { label: "Sequence", value: String(increment) },
      ],
    }
  }

  return {
    kind: "Unknown",
    valid: false,
    canonical: trimmed,
    details: [],
    error:
      "Unrecognized ID format — expected UUID, 26-char ULID, 24-hex ObjectId, or 64-bit Snowflake",
  }
}

// ─── 9. URL Parser ──────────────────────────────────────────────────────────

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "fbclid",
  "gclid",
  "dclid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "ref",
  "igshid",
])

export interface ParsedUrlBreakdown {
  valid: boolean
  href: string
  protocol: string
  username: string
  password: string
  host: string
  hostname: string
  port: string
  origin: string
  pathname: string
  search: string
  hash: string
  params: Array<{ key: string; value: string; isTracking: boolean }>
  error?: string
}

export function parseUrlDetails(raw: string): ParsedUrlBreakdown {
  const trimmed = raw.trim()
  if (!trimmed) {
    return {
      valid: false,
      href: "",
      protocol: "",
      username: "",
      password: "",
      host: "",
      hostname: "",
      port: "",
      origin: "",
      pathname: "",
      search: "",
      hash: "",
      params: [],
      error: "Enter a URL to inspect",
    }
  }

  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`

  try {
    const u = new URL(candidate)
    const params: Array<{ key: string; value: string; isTracking: boolean }> =
      []
    u.searchParams.forEach((value, key) => {
      params.push({
        key,
        value,
        isTracking: TRACKING_PARAMS.has(key.toLowerCase()),
      })
    })
    return {
      valid: true,
      href: u.href,
      protocol: u.protocol,
      username: u.username,
      password: u.password,
      host: u.host,
      hostname: u.hostname,
      port: u.port,
      origin: u.origin,
      pathname: u.pathname,
      search: u.search,
      hash: u.hash,
      params,
    }
  } catch {
    return {
      valid: false,
      href: "",
      protocol: "",
      username: "",
      password: "",
      host: "",
      hostname: "",
      port: "",
      origin: "",
      pathname: "",
      search: "",
      hash: "",
      params: [],
      error: "Malformed URL",
    }
  }
}

export function cleanTrackingParams(
  raw: string,
  opts: { sortParams?: boolean } = {}
): string {
  const parsed = parseUrlDetails(raw)
  if (!parsed.valid) return raw
  const u = new URL(parsed.href)
  const kept: Array<[string, string]> = []
  u.searchParams.forEach((value, key) => {
    if (!TRACKING_PARAMS.has(key.toLowerCase())) {
      kept.push([key, value])
    }
  })
  if (opts.sortParams) {
    kept.sort((a, b) => a[0].localeCompare(b[0]))
  }
  const nextParams = new URLSearchParams()
  for (const [k, v] of kept) {
    nextParams.append(k, v)
  }
  const q = nextParams.toString()
  u.search = q ? `?${q}` : ""
  return u.toString()
}

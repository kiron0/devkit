import { decodeUlid } from "@/lib/tools/dev-tools"

const encoder = new TextEncoder()
const decoder = new TextDecoder()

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

export { htmlToJsx, jsxToHtml } from "@/lib/tools/jsx-convert"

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
    state.pos++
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

export { formatScssSource } from "@/lib/tools/code-formatters"

export {
  bumpSemver,
  compareSemver,
  parseSemver,
  type ParsedSemver,
  type SemverBumpType,
} from "@/lib/tools/semver"
export {
  isValidSemverRange,
  satisfiesSemverRange,
} from "@/lib/tools/semver-range"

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
  snowflakeEpochMs = 1420070400000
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
    const special = /^[0-]+$/.test(clean)
      ? "Nil"
      : /^[f-]+$/.test(clean)
        ? "Max"
        : null
    if (special) {
      return {
        kind: "UUID",
        valid: true,
        canonical: clean,
        version: special,
        variant: "Special value",
        details: [
          { label: "Version", value: `${special} UUID` },
          {
            label: "Meaning",
            value:
              special === "Nil"
                ? "All 128 bits are 0 (RFC 9562 §5.9)"
                : "All 128 bits are 1 (RFC 9562 §5.10)",
          },
        ],
      }
    }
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
      const msHex = clean.replace(/-/g, "").slice(0, 12)
      timestampMs = parseInt(msHex, 16)
      isoDate = new Date(timestampMs).toISOString()
      details.push({ label: "Embedded Timestamp", value: isoDate })
    } else if (versionNibble === "1" || versionNibble === "6") {
      const parts = clean.split("-")
      const ticks = BigInt(
        versionNibble === "1"
          ? `0x${parts[2].slice(1)}${parts[1]}${parts[0]}`
          : `0x${parts[0]}${parts[1]}${parts[2].slice(1)}`
      )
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

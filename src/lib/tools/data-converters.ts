import {
  compressTextLzwBase64,
  decompressTextLzwBase64,
} from "@/lib/tools/text-transforms"

// ──────────────────────────────────────────────────────────────────────────────
// YAML <-> JSON (indentation-based pure TypeScript parser/serializer)
// ──────────────────────────────────────────────────────────────────────────────

function parseYamlScalar(raw: string): unknown {
  const s = raw.trim()
  if (s === "" || s === "null" || s === "~") return null
  if (s === "true") return true
  if (s === "false") return false
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s)
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1)
  }
  if (s.startsWith("[") && s.endsWith("]")) {
    const inner = s.slice(1, -1).trim()
    if (!inner) return []
    return inner.split(",").map((part) => parseYamlScalar(part))
  }
  if (s.startsWith("{") && s.endsWith("}")) {
    const inner = s.slice(1, -1).trim()
    if (!inner) return {}
    const obj: Record<string, unknown> = {}
    for (const pair of inner.split(",")) {
      const idx = pair.indexOf(":")
      if (idx !== -1) {
        const k = pair
          .slice(0, idx)
          .trim()
          .replace(/^['"]|['"]$/g, "")
        obj[k] = parseYamlScalar(pair.slice(idx + 1))
      }
    }
    return obj
  }
  return s
}

interface YamlLine {
  indent: number
  text: string
  lineNo: number
}

function stripYamlComment(line: string): string {
  let inSingle = false
  let inDouble = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === "'" && !inDouble) inSingle = !inSingle
    else if (c === '"' && !inSingle) inDouble = !inDouble
    else if (
      c === "#" &&
      !inSingle &&
      !inDouble &&
      (i === 0 || /\s/.test(line[i - 1]))
    ) {
      return line.slice(0, i)
    }
  }
  return line
}

export function parseYaml(yaml: string): unknown {
  const rawLines = yaml.split(/\r?\n/)
  const lines: YamlLine[] = []
  rawLines.forEach((raw, idx) => {
    if (raw.trim() === "---" || raw.trim() === "...") return
    const stripped = stripYamlComment(raw).replace(/\s+$/, "")
    if (!stripped.trim()) return
    const indent = stripped.length - stripped.trimStart().length
    lines.push({ indent, text: stripped.trim(), lineNo: idx + 1 })
  })

  if (lines.length === 0) return {}

  let pos = 0

  function parseBlock(minIndent: number): unknown {
    if (pos >= lines.length) return null
    const first = lines[pos]
    if (first.text.startsWith("- ") || first.text === "-") {
      const arr: unknown[] = []
      while (
        pos < lines.length &&
        lines[pos].indent === minIndent &&
        (lines[pos].text.startsWith("- ") || lines[pos].text === "-")
      ) {
        const cur = lines[pos]
        const afterDash = cur.text.slice(1).trim()
        pos++
        if (!afterDash) {
          if (pos < lines.length && lines[pos].indent > minIndent) {
            arr.push(parseBlock(lines[pos].indent))
          } else {
            arr.push(null)
          }
        } else if (afterDash.includes(": ") || afterDash.endsWith(":")) {
          // Inline object starting after `- key: val`
          const obj: Record<string, unknown> = {}
          const colon = afterDash.indexOf(":")
          const k = afterDash
            .slice(0, colon)
            .trim()
            .replace(/^['"]|['"]$/g, "")
          const vRaw = afterDash.slice(colon + 1).trim()
          const itemIndent = minIndent + 2
          if (vRaw) {
            obj[k] = parseYamlScalar(vRaw)
          } else if (pos < lines.length && lines[pos].indent > itemIndent) {
            obj[k] = parseBlock(lines[pos].indent)
          } else {
            obj[k] = null
          }
          while (
            pos < lines.length &&
            lines[pos].indent >= itemIndent &&
            !lines[pos].text.startsWith("- ")
          ) {
            const sub = lines[pos]
            const cIdx = sub.text.indexOf(":")
            if (cIdx === -1) break
            const sk = sub.text
              .slice(0, cIdx)
              .trim()
              .replace(/^['"]|['"]$/g, "")
            const sv = sub.text.slice(cIdx + 1).trim()
            pos++
            if (sv) {
              obj[sk] = parseYamlScalar(sv)
            } else if (pos < lines.length && lines[pos].indent > sub.indent) {
              obj[sk] = parseBlock(lines[pos].indent)
            } else {
              obj[sk] = null
            }
          }
          arr.push(obj)
        } else {
          arr.push(parseYamlScalar(afterDash))
        }
      }
      return arr
    }

    if (first.text.includes(": ") || first.text.endsWith(":")) {
      const obj: Record<string, unknown> = {}
      while (pos < lines.length && lines[pos].indent === minIndent) {
        const cur = lines[pos]
        if (cur.text.startsWith("- ")) break
        const colon = cur.text.indexOf(":")
        if (colon === -1) {
          throw new Error(
            `Invalid YAML mapping at line ${cur.lineNo}: "${cur.text}"`
          )
        }
        const key = cur.text
          .slice(0, colon)
          .trim()
          .replace(/^['"]|['"]$/g, "")
        const rest = cur.text.slice(colon + 1).trim()
        pos++
        if (rest) {
          obj[key] = parseYamlScalar(rest)
        } else if (pos < lines.length && lines[pos].indent > minIndent) {
          obj[key] = parseBlock(lines[pos].indent)
        } else if (
          pos < lines.length &&
          lines[pos].indent === minIndent &&
          lines[pos].text.startsWith("- ")
        ) {
          obj[key] = parseBlock(minIndent)
        } else {
          obj[key] = null
        }
      }
      return obj
    }

    pos++
    return parseYamlScalar(first.text)
  }

  return parseBlock(lines[0].indent)
}

export function serializeYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent)
  if (value === null || value === undefined) return "null"
  if (typeof value === "boolean" || typeof value === "number")
    return String(value)
  if (typeof value === "string") {
    if (
      value === "" ||
      /[:#\n"'{}[\],&*]|^(true|false|null|\d+(\.\d+)?)$/i.test(value) ||
      value !== value.trim()
    ) {
      return JSON.stringify(value)
    }
    return value
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]"
    return value
      .map((item) => {
        if (item !== null && typeof item === "object") {
          const inner = serializeYaml(item, indent + 1)
          const firstTrim = inner.trimStart()
          return `${pad}- ${firstTrim}`
        }
        return `${pad}- ${serializeYaml(item, indent + 1)}`
      })
      .join("\n")
  }
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return "{}"
  return entries
    .map(([k, v]) => {
      const safeKey = /[:#\s"']/.test(k) ? JSON.stringify(k) : k
      if (v !== null && typeof v === "object") {
        if (Array.isArray(v) && v.length === 0) return `${pad}${safeKey}: []`
        if (!Array.isArray(v) && Object.keys(v).length === 0)
          return `${pad}${safeKey}: {}`
        return `${pad}${safeKey}:\n${serializeYaml(v, indent + 1)}`
      }
      return `${pad}${safeKey}: ${serializeYaml(v, indent + 1)}`
    })
    .join("\n")
}

// ──────────────────────────────────────────────────────────────────────────────
// Markdown <-> HTML <-> Plain Text
// ──────────────────────────────────────────────────────────────────────────────

function escapeHtmlBasic(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function renderInlineMarkdown(text: string): string {
  let s = escapeHtmlBasic(text)
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>")
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>")
  s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>")
  s = s.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,
    '<a href="$2">$1</a>'
  )
  return s
}

export function convertMarkdownToHtml(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n")
  const out: string[] = []
  let inCode = false
  let inList = false
  let codeLines: string[] = []

  const closeList = () => {
    if (inList) {
      out.push("</ul>")
      inList = false
    }
  }

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      closeList()
      if (!inCode) {
        inCode = true
        codeLines = []
      } else {
        out.push(
          `<pre><code>${escapeHtmlBasic(codeLines.join("\n"))}</code></pre>`
        )
        inCode = false
      }
      continue
    }
    if (inCode) {
      codeLines.push(line)
      continue
    }

    const trimmed = line.trim()
    if (!trimmed) {
      closeList()
      continue
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) {
      closeList()
      const level = headingMatch[1].length
      out.push(
        `<h${level}>${renderInlineMarkdown(headingMatch[2])}</h${level}>`
      )
      continue
    }

    if (trimmed.startsWith("> ")) {
      closeList()
      out.push(
        `<blockquote><p>${renderInlineMarkdown(trimmed.slice(2))}</p></blockquote>`
      )
      continue
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      if (!inList) {
        out.push("<ul>")
        inList = true
      }
      out.push(
        `  <li>${renderInlineMarkdown(trimmed.replace(/^[-*+]\s+/, ""))}</li>`
      )
      continue
    }

    closeList()
    out.push(`<p>${renderInlineMarkdown(trimmed)}</p>`)
  }

  closeList()
  if (inCode) {
    out.push(`<pre><code>${escapeHtmlBasic(codeLines.join("\n"))}</code></pre>`)
  }
  return out.join("\n")
}

export function convertHtmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|pre)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export function convertHtmlToMarkdown(html: string): string {
  let out = html
  out = out.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, body) => {
    return `${"#".repeat(Number(lvl))} ${convertHtmlToPlainText(body)}\n\n`
  })
  out = out.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**")
  out = out.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, "**$1**")
  out = out.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, "*$1*")
  out = out.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`")
  out = out.replace(
    /<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    "[$2]($1)"
  )
  out = out.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "- $1\n")
  out = out.replace(/<\/?(ul|ol|p|div|blockquote)[^>]*>/gi, "\n")
  return convertHtmlToPlainText(out)
}

// ──────────────────────────────────────────────────────────────────────────────
// Binary / Decimal / Octal / Hex
// ──────────────────────────────────────────────────────────────────────────────

export function convertBinaryDecimal(
  input: string,
  from: "binary" | "decimal"
): {
  valid: boolean
  error?: string
  binary: string
  groupedBinary: string
  decimal: string
  hex: string
  octal: string
  bitLength: number
} {
  const clean = input.trim().replace(/[\s_]/g, "")
  if (!clean) {
    return {
      valid: true,
      binary: "0",
      groupedBinary: "0000",
      decimal: "0",
      hex: "0",
      octal: "0",
      bitLength: 1,
    }
  }

  try {
    let val: bigint
    if (from === "binary") {
      if (!/^[01]+$/.test(clean)) {
        return {
          valid: false,
          error: "Binary input may only contain digits 0 and 1",
          binary: "",
          groupedBinary: "",
          decimal: "",
          hex: "",
          octal: "",
          bitLength: 0,
        }
      }
      val = BigInt(`0b${clean}`)
    } else {
      if (!/^\d+$/.test(clean)) {
        return {
          valid: false,
          error: "Enter a non-negative base-10 integer",
          binary: "",
          groupedBinary: "",
          decimal: "",
          hex: "",
          octal: "",
          bitLength: 0,
        }
      }
      val = BigInt(clean)
    }

    const binary = val.toString(2)
    const paddedLen = Math.ceil(binary.length / 4) * 4
    const groupedBinary = binary
      .padStart(paddedLen, "0")
      .replace(/(.{4})/g, "$1 ")
      .trim()

    return {
      valid: true,
      binary,
      groupedBinary,
      decimal: val.toString(10),
      hex: val.toString(16).toUpperCase(),
      octal: val.toString(8),
      bitLength: binary.length,
    }
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : "Conversion failed",
      binary: "",
      groupedBinary: "",
      decimal: "",
      hex: "",
      octal: "",
      bitLength: 0,
    }
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// Hex <-> ASCII / UTF-8
// ──────────────────────────────────────────────────────────────────────────────

export type HexDelimiter = " " | "" | ":" | "0x"

export function textToHexFormatted(
  text: string,
  delimiter: HexDelimiter = " "
): string {
  const bytes = new TextEncoder().encode(text)
  const parts = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0"))
  if (delimiter === "0x") return parts.map((p) => `0x${p}`).join(" ")
  return parts.join(delimiter)
}

export function hexToTextSafe(hex: string): string {
  const cleaned = hex
    .trim()
    .replace(/0x/gi, "")
    .replace(/[:,\s-]+/g, "")
  if (!cleaned) return ""
  if (cleaned.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleaned)) {
    throw new Error(
      "Invalid hex byte sequence (must have even count of hex digits)"
    )
  }
  const bytes = new Uint8Array(cleaned.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16)
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes)
}

// ──────────────────────────────────────────────────────────────────────────────
// PHP Array <-> JSON
// ──────────────────────────────────────────────────────────────────────────────

export function jsonValueToPhp(value: unknown, indent = 0): string {
  const pad = "    ".repeat(indent)
  const innerPad = "    ".repeat(indent + 1)

  if (value === null || value === undefined) return "null"
  if (typeof value === "boolean") return value ? "true" : "false"
  if (typeof value === "number") return String(value)
  if (typeof value === "string") {
    return `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]"
    const rows = value.map(
      (item) => `${innerPad}${jsonValueToPhp(item, indent + 1)}`
    )
    return `[\n${rows.join(",\n")},\n${pad}]`
  }
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return "[]"
  const rows = entries.map(
    ([k, v]) =>
      `${innerPad}'${k.replace(/'/g, "\\'")}' => ${jsonValueToPhp(v, indent + 1)}`
  )
  return `[\n${rows.join(",\n")},\n${pad}]`
}

export function parsePhpArrayToJson(phpCode: string): unknown {
  let src = phpCode.trim()
  if (!src) return {}
  src = src
    .replace(/^<\?php\s*/i, "")
    .replace(/;\s*$/, "")
    .trim()
  if (src.startsWith("return ")) src = src.slice(7).trim()

  // Tokenizer for PHP array literals ([], array(), 'str', "str", =>, null, true, false, numbers)
  let i = 0
  const skipWs = () => {
    while (i < src.length) {
      if (/\s/.test(src[i])) {
        i++
      } else if (src[i] === "/" && src[i + 1] === "/") {
        while (i < src.length && src[i] !== "\n") i++
      } else if (src[i] === "#") {
        while (i < src.length && src[i] !== "\n") i++
      } else {
        break
      }
    }
  }

  function parseString(quote: "'" | '"'): string {
    i++ // skip opening quote
    let out = ""
    while (i < src.length) {
      const ch = src[i]
      if (ch === "\\" && i + 1 < src.length) {
        const nx = src[i + 1]
        if (quote === '"' && nx === "n") out += "\n"
        else if (quote === '"' && nx === "t") out += "\t"
        else out += nx
        i += 2
        continue
      }
      if (ch === quote) {
        i++
        return out
      }
      out += ch
      i++
    }
    throw new Error("Unterminated PHP string")
  }

  function parseValue(): unknown {
    skipWs()
    if (i >= src.length) throw new Error("Unexpected end of PHP input")

    if (src[i] === "[") {
      i++
      return parseArrayBody("]")
    }
    if (src.slice(i, i + 6).toLowerCase() === "array(") {
      i += 6
      return parseArrayBody(")")
    }
    if (src[i] === "'" || src[i] === '"') {
      return parseString(src[i] as "'" | '"')
    }
    const wordMatch = src.slice(i).match(/^(true|false|null)\b/i)
    if (wordMatch) {
      i += wordMatch[0].length
      const w = wordMatch[0].toLowerCase()
      if (w === "true") return true
      if (w === "false") return false
      return null
    }
    const numMatch = src.slice(i).match(/^-?\d+(\.\d+)?/)
    if (numMatch) {
      i += numMatch[0].length
      return Number(numMatch[0])
    }
    throw new Error(`Unexpected token near "${src.slice(i, i + 16)}"`)
  }

  function parseArrayBody(closing: "]" | ")"): unknown {
    const pairs: Array<{ key?: string; val: unknown }> = []
    let isAssoc = false

    while (i < src.length) {
      skipWs()
      if (src[i] === closing) {
        i++
        break
      }
      const firstVal = parseValue()
      skipWs()
      if (src.slice(i, i + 2) === "=>") {
        isAssoc = true
        i += 2
        const actualVal = parseValue()
        pairs.push({ key: String(firstVal), val: actualVal })
      } else {
        pairs.push({ val: firstVal })
      }
      skipWs()
      if (src[i] === ",") {
        i++
        continue
      }
      if (src[i] === closing) {
        i++
        break
      }
      throw new Error(
        `Expected ',' or '${closing}' near "${src.slice(i, i + 12)}"`
      )
    }

    if (pairs.length === 0) return []
    if (!isAssoc) return pairs.map((p) => p.val)
    const obj: Record<string, unknown> = {}
    pairs.forEach((p, idx) => {
      obj[p.key ?? String(idx)] = p.val
    })
    return obj
  }

  return parseValue()
}

// ──────────────────────────────────────────────────────────────────────────────
// GZip / Deflate Client Compressor
// ──────────────────────────────────────────────────────────────────────────────

function uint8ToBase64(bytes: Uint8Array): string {
  let bin = ""
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin)
}

function base64ToUint8(b64: string): Uint8Array {
  const bin = atob(b64.trim())
  const arr = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
  return arr
}

async function transformWithCompressionStream(
  bytes: Uint8Array,
  stream: TransformStream<Uint8Array, Uint8Array>
): Promise<Uint8Array> {
  const writer = stream.writable.getWriter()
  const reader = stream.readable.getReader()
  const readAll = (async () => {
    const chunks: Uint8Array[] = []
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      if (value) chunks.push(value)
    }
    const total = chunks.reduce((n, c) => n + c.length, 0)
    const out = new Uint8Array(total)
    let offset = 0
    for (const c of chunks) {
      out.set(c, offset)
      offset += c.length
    }
    return out
  })()
  await writer.write(bytes)
  await writer.close()
  return readAll
}

export async function gzipCompressString(input: string): Promise<{
  base64: string
  method: "gzip" | "lzw-fallback"
}> {
  if (!input) return { base64: "", method: "gzip" }

  if (typeof CompressionStream !== "undefined") {
    try {
      const encoded = new TextEncoder().encode(input)
      const compressed = await transformWithCompressionStream(
        encoded,
        new CompressionStream("gzip") as unknown as TransformStream<
          Uint8Array,
          Uint8Array
        >
      )
      return { base64: uint8ToBase64(compressed), method: "gzip" }
    } catch {
      // Fallback when stream transform fails in constrained environments
    }
  }

  return { base64: compressTextLzwBase64(input), method: "lzw-fallback" }
}

export async function gzipDecompressString(
  base64Input: string
): Promise<string> {
  const trimmed = base64Input.trim()
  if (!trimmed) return ""

  try {
    const peek = atob(trimmed)
    if (peek.startsWith("LZW1")) {
      return decompressTextLzwBase64(trimmed)
    }
  } catch {
    throw new Error("Invalid Base64 gzip payload")
  }

  if (typeof DecompressionStream !== "undefined") {
    const bytes = base64ToUint8(trimmed)
    const decompressed = await transformWithCompressionStream(
      bytes,
      new DecompressionStream("gzip") as unknown as TransformStream<
        Uint8Array,
        Uint8Array
      >
    )
    return new TextDecoder().decode(decompressed)
  }

  return decompressTextLzwBase64(trimmed)
}

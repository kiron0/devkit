import {
  compressTextLzwBase64,
  decompressTextLzwBase64,
} from "@/lib/tools/text-transforms"

export { parseYaml, serializeYaml } from "@/lib/tools/yaml"
export {
  convertHtmlToMarkdown,
  convertHtmlToPlainText,
  convertMarkdownToHtml,
} from "@/lib/tools/markdown-convert"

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
    .replace(/0x|\\x|%(?=[0-9a-f]{2})/gi, "")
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
    i++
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
    const numMatch = src
      .slice(i)
      .match(/^-?(?:0x[\da-f]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)/i)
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
    } catch {}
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

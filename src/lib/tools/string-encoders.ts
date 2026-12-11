const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"

const BASE58_MAP = new Map<string, number>(
  Array.from(BASE58_ALPHABET).map((ch, idx) => [ch, idx])
)

export function encodeBase58Bytes(bytes: Uint8Array): string {
  if (bytes.length === 0) return ""

  let zeros = 0
  while (zeros < bytes.length && bytes[zeros] === 0) {
    zeros++
  }

  const input = Array.from(bytes.slice(zeros))
  const encoded: number[] = []

  for (let i = 0; i < input.length; i++) {
    let carry = input[i]
    for (let j = 0; j < encoded.length; j++) {
      carry += encoded[j] << 8
      encoded[j] = carry % 58
      carry = Math.floor(carry / 58)
    }
    while (carry > 0) {
      encoded.push(carry % 58)
      carry = Math.floor(carry / 58)
    }
  }

  let result = "1".repeat(zeros)
  for (let i = encoded.length - 1; i >= 0; i--) {
    result += BASE58_ALPHABET[encoded[i]]
  }
  return result
}

export function decodeBase58ToBytes(str: string): Uint8Array {
  const cleaned = str.trim()
  if (cleaned.length === 0) return new Uint8Array(0)

  let zeros = 0
  while (zeros < cleaned.length && cleaned[zeros] === "1") {
    zeros++
  }

  const bytes: number[] = []
  for (let i = zeros; i < cleaned.length; i++) {
    const val = BASE58_MAP.get(cleaned[i])
    if (val === undefined) {
      throw new Error(
        `Invalid Base58 character "${cleaned[i]}" at position ${i + 1}`
      )
    }
    let carry = val
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58
      bytes[j] = carry & 0xff
      carry >>= 8
    }
    while (carry > 0) {
      bytes.push(carry & 0xff)
      carry >>= 8
    }
  }

  const output = new Uint8Array(zeros + bytes.length)
  for (let i = 0; i < bytes.length; i++) {
    output[zeros + i] = bytes[bytes.length - 1 - i]
  }
  return output
}

export function encodeBase58Text(text: string): string {
  return encodeBase58Bytes(new TextEncoder().encode(text))
}

export function decodeBase58ToText(encoded: string): string {
  const bytes = decodeBase58ToBytes(encoded)
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes)
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

export function hexToBytes(hex: string): Uint8Array {
  const normalized = hex.replace(/^0x/i, "").replace(/\s+/g, "")
  if (normalized.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(normalized)) {
    throw new Error("Invalid hex string")
  }
  const bytes = new Uint8Array(normalized.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(normalized.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

const NAMED_ENCODE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "\u00A0": "&nbsp;",
  "©": "&copy;",
  "®": "&reg;",
  "™": "&trade;",
  "€": "&euro;",
  "£": "&pound;",
  "¥": "&yen;",
  "°": "&deg;",
  "—": "&mdash;",
  "–": "&ndash;",
  "…": "&hellip;",
  "←": "&larr;",
  "→": "&rarr;",
  "↑": "&uarr;",
  "↓": "&darr;",
  "×": "&times;",
  "÷": "&divide;",
  "±": "&plusmn;",
}

const NAMED_DECODE_MAP: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(NAMED_ENCODE_MAP).map(([char, entity]) => [
      entity.slice(1, -1),
      char,
    ])
  ),
  apos: "'",
  quot: '"',
  amp: "&",
  lt: "<",
  gt: ">",
  nbsp: "\u00A0",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
  middot: "·",
  sect: "§",
  para: "¶",
}

export type HtmlEntityMode = "minimal" | "named" | "numeric" | "all-non-ascii"

export function encodeHtmlEntities(
  input: string,
  mode: HtmlEntityMode = "named"
): string {
  if (!input) return ""
  return Array.from(input)
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0
      if (mode === "minimal") {
        if (
          ch === "&" ||
          ch === "<" ||
          ch === ">" ||
          ch === '"' ||
          ch === "'"
        ) {
          return NAMED_ENCODE_MAP[ch]
        }
        return ch
      }
      if (mode === "numeric") {
        if (
          ch === "&" ||
          ch === "<" ||
          ch === ">" ||
          ch === '"' ||
          ch === "'" ||
          cp > 0x7e
        ) {
          return `&#${cp};`
        }
        return ch
      }
      if (mode === "all-non-ascii") {
        if (NAMED_ENCODE_MAP[ch]) return NAMED_ENCODE_MAP[ch]
        if (cp > 0x7e) return `&#x${cp.toString(16).toUpperCase()};`
        return ch
      }
      // named
      if (NAMED_ENCODE_MAP[ch]) return NAMED_ENCODE_MAP[ch]
      if (cp > 0x7e) return `&#${cp};`
      return ch
    })
    .join("")
}

export function decodeHtmlEntities(input: string): string {
  if (!input) return ""
  return input.replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z0-9]+);/g,
    (full, body) => {
      if (body.startsWith("#x") || body.startsWith("#X")) {
        const cp = parseInt(body.slice(2), 16)
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full
      }
      if (body.startsWith("#")) {
        const cp = parseInt(body.slice(1), 10)
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full
      }
      return NAMED_DECODE_MAP[body] ?? full
    }
  )
}

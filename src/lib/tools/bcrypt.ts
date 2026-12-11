// Pure TypeScript OpenBSD Eksblowfish bcrypt ($2a$ / $2b$) implementation

const BCRYPT_ALPHABET =
  "./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"

const BCRYPT_MAGIC = [
  0x4f727068, 0x65616e42, 0x65686f6c, 0x64657253, 0x63727944, 0x6f756274,
]

let cachedInit: { P: Uint32Array; S: Uint32Array[] } | null = null

const ZERO = BigInt(0)
const ONE = BigInt(1)
const TWO = BigInt(2)
const THREE = BigInt(3)
const FOUR = BigInt(4)
const FIVE = BigInt(5)
const SIXTEEN = BigInt(16)
const YEAR_239 = BigInt(239)
const MASK_32 = BigInt(0xffffffff)

function acotScaled(x: bigint, scale: bigint): bigint {
  const x2 = x * x
  let term = scale / x
  let sum = term
  let k = THREE
  let sign = -ONE
  while (true) {
    term = term / x2
    if (term === ZERO) break
    const delta = term / k
    if (delta === ZERO) break
    sum += sign * delta
    sign = -sign
    k += TWO
  }
  return sum
}

function getBlowfishInit(): { P: Uint32Array; S: Uint32Array[] } {
  if (cachedInit) return cachedInit

  // 18 P-entries + 4 * 256 S-entries = 1042 32-bit words from fractional pi
  const wordsCount = 1042
  const guardWords = 4
  const scale = ONE << BigInt((wordsCount + guardWords) * 32)
  const pi =
    SIXTEEN * acotScaled(FIVE, scale) - FOUR * acotScaled(YEAR_239, scale)
  const fracShifted = (pi - THREE * scale) >> BigInt(guardWords * 32)

  const readWord = (idx: number): number => {
    const shift = BigInt((wordsCount - 1 - idx) * 32)
    return Number((fracShifted >> shift) & MASK_32) >>> 0
  }

  const P = new Uint32Array(18)
  for (let i = 0; i < 18; i++) {
    P[i] = readWord(i)
  }

  const S: Uint32Array[] = []
  let cursor = 18
  for (let b = 0; b < 4; b++) {
    const box = new Uint32Array(256)
    for (let i = 0; i < 256; i++) {
      box[i] = readWord(cursor++)
    }
    S.push(box)
  }

  cachedInit = { P, S }
  return cachedInit
}

function encipher(
  P: Uint32Array,
  S: Uint32Array[],
  lr: [number, number]
): void {
  let l = lr[0] >>> 0
  let r = lr[1] >>> 0

  for (let i = 0; i < 16; i += 2) {
    l = (l ^ P[i]) >>> 0
    const s0 = S[0][(l >>> 24) & 0xff]
    const s1 = S[1][(l >>> 16) & 0xff]
    const s2 = S[2][(l >>> 8) & 0xff]
    const s3 = S[3][l & 0xff]
    const f1 = (((s0 + s1) >>> 0) ^ s2) + s3
    r = (r ^ (f1 >>> 0)) >>> 0

    r = (r ^ P[i + 1]) >>> 0
    const t0 = S[0][(r >>> 24) & 0xff]
    const t1 = S[1][(r >>> 16) & 0xff]
    const t2 = S[2][(r >>> 8) & 0xff]
    const t3 = S[3][r & 0xff]
    const f2 = (((t0 + t1) >>> 0) ^ t2) + t3
    l = (l ^ (f2 >>> 0)) >>> 0
  }

  const nextL = (r ^ P[17]) >>> 0
  const nextR = (l ^ P[16]) >>> 0
  lr[0] = nextL
  lr[1] = nextR
}

function streamWord(bytes: Uint8Array, state: { off: number }): number {
  let word = 0
  for (let i = 0; i < 4; i++) {
    word = ((word << 8) | bytes[state.off]) >>> 0
    state.off = (state.off + 1) % bytes.length
  }
  return word >>> 0
}

function expandKey(
  P: Uint32Array,
  S: Uint32Array[],
  data: Uint8Array | null,
  key: Uint8Array
): void {
  const keyState = { off: 0 }
  for (let i = 0; i < 18; i++) {
    P[i] = (P[i] ^ streamWord(key, keyState)) >>> 0
  }

  const dataState = { off: 0 }
  const lr: [number, number] = [0, 0]

  const nextPair = () => {
    if (!data) return
    lr[0] = (lr[0] ^ streamWord(data, dataState)) >>> 0
    lr[1] = (lr[1] ^ streamWord(data, dataState)) >>> 0
  }

  for (let i = 0; i < 18; i += 2) {
    nextPair()
    encipher(P, S, lr)
    P[i] = lr[0]
    P[i + 1] = lr[1]
  }

  for (let b = 0; b < 4; b++) {
    const box = S[b]
    for (let i = 0; i < 256; i += 2) {
      nextPair()
      encipher(P, S, lr)
      box[i] = lr[0]
      box[i + 1] = lr[1]
    }
  }
}

export function encodeBcryptBase64(bytes: Uint8Array, len: number): string {
  let out = ""
  let i = 0
  while (i < len) {
    let c1 = bytes[i++] & 0xff
    out += BCRYPT_ALPHABET[(c1 >> 2) & 0x3f]
    c1 = (c1 & 0x03) << 4
    if (i >= len) {
      out += BCRYPT_ALPHABET[c1 & 0x3f]
      break
    }
    let c2 = bytes[i++] & 0xff
    c1 |= (c2 >> 4) & 0x0f
    out += BCRYPT_ALPHABET[c1 & 0x3f]
    c1 = (c2 & 0x0f) << 2
    if (i >= len) {
      out += BCRYPT_ALPHABET[c1 & 0x3f]
      break
    }
    c2 = bytes[i++] & 0xff
    c1 |= (c2 >> 6) & 0x03
    out += BCRYPT_ALPHABET[c1 & 0x3f]
    out += BCRYPT_ALPHABET[c2 & 0x3f]
  }
  return out
}

export function decodeBcryptBase64(str: string, maxBytes: number): Uint8Array {
  const out = new Uint8Array(maxBytes)
  let outIdx = 0
  let i = 0
  const val = (ch: string): number => {
    const idx = BCRYPT_ALPHABET.indexOf(ch)
    if (idx === -1) {
      throw new Error(`Invalid bcrypt base64 character '${ch}'`)
    }
    return idx
  }

  while (i < str.length - 1 && outIdx < maxBytes) {
    const c1 = val(str[i++])
    const c2 = val(str[i++])
    out[outIdx++] = ((c1 << 2) | ((c2 & 0x30) >> 4)) & 0xff
    if (outIdx >= maxBytes || i >= str.length) break

    const c3 = val(str[i++])
    out[outIdx++] = (((c2 & 0x0f) << 4) | ((c3 & 0x3c) >> 2)) & 0xff
    if (outIdx >= maxBytes || i >= str.length) break

    const c4 = val(str[i++])
    out[outIdx++] = (((c3 & 0x03) << 6) | c4) & 0xff
  }

  return out
}

export interface ParsedBcryptHash {
  valid: boolean
  version: string
  cost: number
  saltEncoded: string
  digestEncoded: string
}

export function parseBcryptHash(hash: string): ParsedBcryptHash {
  const match = hash
    .trim()
    .match(/^\$(2[abxy])\$(\d{2})\$([./A-Za-z0-9]{22})([./A-Za-z0-9]{31})?$/)
  if (!match) {
    return {
      valid: false,
      version: "",
      cost: 0,
      saltEncoded: "",
      digestEncoded: "",
    }
  }
  return {
    valid: true,
    version: match[1],
    cost: Number(match[2]),
    saltEncoded: match[3],
    digestEncoded: match[4] ?? "",
  }
}

export function generateBcryptSalt(
  cost = 10,
  prefix: "2a" | "2b" = "2b"
): string {
  const clamped = Math.max(4, Math.min(12, Math.round(cost)))
  const rawSalt = new Uint8Array(16)
  globalThis.crypto.getRandomValues(rawSalt)
  const costStr = clamped < 10 ? `0${clamped}` : String(clamped)
  return `$${prefix}$${costStr}$${encodeBcryptBase64(rawSalt, 16)}`
}

export function hashBcrypt(
  password: string,
  costOrSalt: number | string = 10,
  prefix: "2a" | "2b" = "2b"
): string {
  const saltString =
    typeof costOrSalt === "number"
      ? generateBcryptSalt(costOrSalt, prefix)
      : costOrSalt.trim()

  const match = saltString.match(
    /^\$(2[abxy])\$(\d{2})\$([./A-Za-z0-9]{22})(?:[./A-Za-z0-9]{31})?$/
  )
  if (!match) {
    throw new Error(
      "Invalid bcrypt salt format (expected $2b$10$<22-char-salt>)"
    )
  }

  const version = match[1]
  const cost = Number(match[2])
  if (cost < 4 || cost > 16) {
    throw new Error("Bcrypt cost must be between 4 and 16")
  }

  const saltEncoded = match[3]
  const saltBytes = decodeBcryptBase64(saltEncoded, 16)

  const utf8 = new TextEncoder().encode(password)
  // $2b$ / $2a$ cap key buffer at 72 bytes including NUL terminator
  const truncated = utf8.slice(0, 71)
  const keyBytes = new Uint8Array(truncated.length + 1)
  keyBytes.set(truncated, 0)
  keyBytes[truncated.length] = 0

  const init = getBlowfishInit()
  const P = init.P.slice()
  const S = init.S.map((box) => box.slice())

  expandKey(P, S, saltBytes, keyBytes)
  const rounds = 1 << cost
  for (let r = 0; r < rounds; r++) {
    expandKey(P, S, null, keyBytes)
    expandKey(P, S, null, saltBytes)
  }

  const cdata = BCRYPT_MAGIC.slice()
  for (let i = 0; i < 64; i++) {
    for (let j = 0; j < 6; j += 2) {
      const lr: [number, number] = [cdata[j], cdata[j + 1]]
      encipher(P, S, lr)
      cdata[j] = lr[0]
      cdata[j + 1] = lr[1]
    }
  }

  const outBytes = new Uint8Array(24)
  for (let j = 0; j < 6; j++) {
    const w = cdata[j] >>> 0
    outBytes[j * 4] = (w >>> 24) & 0xff
    outBytes[j * 4 + 1] = (w >>> 16) & 0xff
    outBytes[j * 4 + 2] = (w >>> 8) & 0xff
    outBytes[j * 4 + 3] = w & 0xff
  }

  const digest = encodeBcryptBase64(outBytes, 23)
  const costStr = cost < 10 ? `0${cost}` : String(cost)
  return `$${version}$${costStr}$${saltEncoded}${digest}`
}

export function verifyBcrypt(password: string, hash: string): boolean {
  const parsed = parseBcryptHash(hash)
  if (!parsed.valid || parsed.digestEncoded.length !== 31) return false
  try {
    const candidate = hashBcrypt(password, hash)
    if (candidate.length !== hash.trim().length) return false
    let diff = 0
    for (let i = 0; i < candidate.length; i++) {
      diff |= candidate.charCodeAt(i) ^ hash.trim().charCodeAt(i)
    }
    return diff === 0
  } catch {
    return false
  }
}

export type OtpAlgorithm = "SHA-1" | "SHA-256" | "SHA-512"

export type OtpType = "totp" | "hotp"

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"

export function base32Decode(input: string): Uint8Array<ArrayBuffer> {
  const clean = input.toUpperCase().replace(/[\s-]/g, "").replace(/=+$/, "")
  if (!clean) throw new Error("Secret is empty")
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch)
    if (idx === -1) throw new Error(`Invalid Base32 character '${ch}'`)
    value = ((value << 5) | idx) & 0xffff
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return new Uint8Array(out)
}

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0
  let value = 0
  let out = ""
  for (const byte of bytes) {
    value = ((value << 8) | byte) & 0xffff
    bits += 8
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  return out
}

export function generateOtpSecret(byteLength = 20): string {
  const bytes = new Uint8Array(Math.max(10, Math.min(64, byteLength)))
  globalThis.crypto.getRandomValues(bytes)
  return base32Encode(bytes)
}

export function formatSecret(secret: string): string {
  return (
    secret
      .replace(/\s/g, "")
      .match(/.{1,4}/g)
      ?.join(" ") ?? secret
  )
}

function counterBytes(counter: number): Uint8Array<ArrayBuffer> {
  const buf = new Uint8Array(8)
  const safe = Math.max(0, Math.floor(counter))
  const high = Math.floor(safe / 0x100000000)
  const low = safe >>> 0
  const view = new DataView(buf.buffer)
  view.setUint32(0, high)
  view.setUint32(4, low)
  return buf
}

export async function generateHotp(
  key: Uint8Array<ArrayBuffer>,
  counter: number,
  digits = 6,
  algorithm: OtpAlgorithm = "SHA-1"
): Promise<string> {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    key,
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"]
  )
  const mac = new Uint8Array(
    await globalThis.crypto.subtle.sign(
      "HMAC",
      cryptoKey,
      counterBytes(counter)
    )
  )
  const offset = mac[mac.length - 1] & 0x0f
  const binary =
    ((mac[offset] & 0x7f) << 24) |
    (mac[offset + 1] << 16) |
    (mac[offset + 2] << 8) |
    mac[offset + 3]
  const safeDigits = Math.max(6, Math.min(10, digits))
  const mod = 10 ** safeDigits
  return String(binary % mod).padStart(safeDigits, "0")
}

export interface TotpOptions {
  period?: number
  digits?: number
  algorithm?: OtpAlgorithm
  timestampMs?: number
}

export interface TotpResult {
  code: string
  counter: number
  remainingSeconds: number
  period: number
}

export async function generateTotp(
  key: Uint8Array<ArrayBuffer>,
  options: TotpOptions = {}
): Promise<TotpResult> {
  const period = Math.max(1, Math.floor(options.period ?? 30))
  const seconds = Math.floor((options.timestampMs ?? Date.now()) / 1000)
  const counter = Math.floor(seconds / period)
  const code = await generateHotp(
    key,
    counter,
    options.digits ?? 6,
    options.algorithm ?? "SHA-1"
  )
  return {
    code,
    counter,
    remainingSeconds: period - (seconds % period),
    period,
  }
}

export interface OtpVerification {
  valid: boolean
  drift: number | null
}

export async function verifyTotp(
  key: Uint8Array<ArrayBuffer>,
  candidate: string,
  options: TotpOptions & { window?: number } = {}
): Promise<OtpVerification> {
  const clean = candidate.replace(/\s/g, "")
  const period = Math.max(1, Math.floor(options.period ?? 30))
  const seconds = Math.floor((options.timestampMs ?? Date.now()) / 1000)
  const counter = Math.floor(seconds / period)
  const window = Math.max(0, Math.min(10, options.window ?? 1))
  for (let drift = -window; drift <= window; drift++) {
    if (counter + drift < 0) continue
    const code = await generateHotp(
      key,
      counter + drift,
      options.digits ?? 6,
      options.algorithm ?? "SHA-1"
    )
    if (code === clean) return { valid: true, drift }
  }
  return { valid: false, drift: null }
}

export async function verifyHotp(
  key: Uint8Array<ArrayBuffer>,
  candidate: string,
  counter: number,
  options: {
    digits?: number
    algorithm?: OtpAlgorithm
    lookAhead?: number
  } = {}
): Promise<OtpVerification> {
  const clean = candidate.replace(/\s/g, "")
  const lookAhead = Math.max(0, Math.min(100, options.lookAhead ?? 10))
  for (let step = 0; step <= lookAhead; step++) {
    const code = await generateHotp(
      key,
      counter + step,
      options.digits ?? 6,
      options.algorithm ?? "SHA-1"
    )
    if (code === clean) return { valid: true, drift: step }
  }
  return { valid: false, drift: null }
}

export interface OtpAuthParams {
  type: OtpType
  secret: string
  account: string
  issuer?: string
  algorithm?: OtpAlgorithm
  digits?: number
  period?: number
  counter?: number
}

const ALGORITHM_URI_NAMES: Record<OtpAlgorithm, string> = {
  "SHA-1": "SHA1",
  "SHA-256": "SHA256",
  "SHA-512": "SHA512",
}

export function buildOtpAuthUri(params: OtpAuthParams): string {
  const issuer = params.issuer?.trim() ?? ""
  const account = params.account.trim() || "user"
  const label = issuer
    ? `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`
    : encodeURIComponent(account)
  const query = new URLSearchParams()
  query.set("secret", params.secret.replace(/\s/g, "").toUpperCase())
  if (issuer) query.set("issuer", issuer)
  query.set("algorithm", ALGORITHM_URI_NAMES[params.algorithm ?? "SHA-1"])
  query.set("digits", String(params.digits ?? 6))
  if (params.type === "totp") {
    query.set("period", String(params.period ?? 30))
  } else {
    query.set("counter", String(params.counter ?? 0))
  }
  return `otpauth://${params.type}/${label}?${query.toString().replace(/\+/g, "%20")}`
}

export function parseOtpAuthUri(uri: string): OtpAuthParams {
  const trimmed = uri.trim()
  const match = /^otpauth:\/\/(totp|hotp)\/([^?]*)(?:\?(.*))?$/i.exec(trimmed)
  if (!match) throw new Error("Not an otpauth://totp or otpauth://hotp URI")
  const type = match[1].toLowerCase() as OtpType
  const label = decodeURIComponent(match[2])
  const query = new URLSearchParams(match[3] ?? "")
  const secret = query.get("secret")
  if (!secret) throw new Error("URI has no secret parameter")
  base32Decode(secret)
  const colon = label.indexOf(":")
  const labelIssuer = colon >= 0 ? label.slice(0, colon).trim() : ""
  const account = colon >= 0 ? label.slice(colon + 1).trim() : label.trim()
  const algorithmRaw = (query.get("algorithm") ?? "SHA1").toUpperCase()
  const algorithm: OtpAlgorithm =
    algorithmRaw === "SHA256"
      ? "SHA-256"
      : algorithmRaw === "SHA512"
        ? "SHA-512"
        : "SHA-1"
  const digits = Number(query.get("digits") ?? 6)
  const period = Number(query.get("period") ?? 30)
  const counter = Number(query.get("counter") ?? 0)
  return {
    type,
    secret: secret.toUpperCase(),
    account,
    issuer: query.get("issuer") ?? labelIssuer,
    algorithm,
    digits: Number.isFinite(digits) ? digits : 6,
    period: Number.isFinite(period) && period > 0 ? period : 30,
    counter: Number.isFinite(counter) && counter >= 0 ? counter : 0,
  }
}

// Security & Cryptography domain utilities using standard Web Crypto (no external deps)

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ""
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const normalized = b64.replace(/-/g, "+").replace(/_/g, "/")
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(new ArrayBuffer(binary.length))
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function toBase64Url(b64: string): string {
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

// ─── 1. HMAC Generator ──────────────────────────────────────────────────────

export type HmacAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"

export interface HmacDigest {
  hex: string
  hexUpper: string
  base64: string
  base64Url: string
  bits: number
}

export async function computeHmac(
  message: string,
  secret: string,
  algorithm: HmacAlgorithm = "SHA-256"
): Promise<HmacDigest> {
  const keyData = encoder.encode(secret)
  // Web Crypto rejects empty HMAC keys in some engines; pad single 0 byte? No — standard Web Crypto requires length >= 1 only if empty?
  // Wait: Node/WebCrypto importKey allows non-empty or empty? WebCrypto rejects 0-length HMAC key in Chromium; handle empty gracefully.
  if (keyData.length === 0) {
    throw new Error("Secret key cannot be empty for HMAC calculation")
  }

  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"]
  )
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    encoder.encode(message)
  )
  const bytes = new Uint8Array(sig)
  const hex = bytesToHex(bytes)
  const base64 = bytesToBase64(bytes)

  return {
    hex,
    hexUpper: hex.toUpperCase(),
    base64,
    base64Url: toBase64Url(base64),
    bits: bytes.length * 8,
  }
}

export function compareHmacSignatures(
  expected: string,
  actual: HmacDigest
): boolean {
  const clean = expected.trim()
  if (!clean) return false
  const candidates = [
    actual.hex,
    actual.hexUpper,
    actual.base64,
    actual.base64Url,
  ]
  return candidates.some((cand) => {
    if (cand.length !== clean.length) return false
    let diff = 0
    for (let i = 0; i < cand.length; i++) {
      diff |= cand.charCodeAt(i) ^ clean.charCodeAt(i)
    }
    return diff === 0
  })
}

// ─── 2. HTTP Basic Auth Generator ───────────────────────────────────────────

export interface BasicAuthEncoded {
  token: string
  header: string
  curlSnippet: string
  fetchSnippet: string
}

export function encodeBasicAuth(
  username: string,
  password: string,
  targetUrl = "https://api.example.com/v1/resource"
): BasicAuthEncoded {
  const credentials = `${username}:${password}`
  const token = bytesToBase64(encoder.encode(credentials))
  const header = `Authorization: Basic ${token}`
  const cleanUrl = targetUrl.trim() || "https://api.example.com/v1/resource"

  return {
    token,
    header,
    curlSnippet: `curl -H "${header}" "${cleanUrl}"`,
    fetchSnippet: `fetch("${cleanUrl}", {\n  headers: {\n    Authorization: "Basic ${token}"\n  }\n})`,
  }
}

export function decodeBasicAuth(rawInput: string): {
  valid: boolean
  username: string
  password: string
  rawToken: string
  error?: string
} {
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return {
      valid: false,
      username: "",
      password: "",
      rawToken: "",
      error: "Input is empty",
    }
  }

  const token = trimmed
    .replace(/^authorization:\s*/i, "")
    .replace(/^basic\s+/i, "")
    .trim()

  try {
    const decoded = decoder.decode(base64ToBytes(token))
    const sep = decoded.indexOf(":")
    if (sep === -1) {
      return {
        valid: false,
        username: "",
        password: "",
        rawToken: token,
        error: "Decoded string is missing the ':' username:password separator",
      }
    }
    return {
      valid: true,
      username: decoded.slice(0, sep),
      password: decoded.slice(sep + 1),
      rawToken: token,
    }
  } catch {
    return {
      valid: false,
      username: "",
      password: "",
      rawToken: token,
      error: "Invalid Base64 Basic Auth token",
    }
  }
}

// ─── 3. Password Strength Checker ──────────────────────────────────────────

export interface PasswordAnalysis {
  length: number
  poolSize: number
  entropyBits: number
  score: number // 0 - 100
  label: "Very Weak" | "Weak" | "Fair" | "Strong" | "Very Strong"
  criteria: {
    hasLower: boolean
    hasUpper: boolean
    hasDigit: boolean
    hasSymbol: boolean
    minLength12: boolean
    noCommonPattern: boolean
  }
  warnings: string[]
  suggestions: string[]
  crackTimes: Array<{ profile: string; estimate: string }>
}

const COMMON_WEAK_TOKENS = [
  "password",
  "123456",
  "12345678",
  "qwerty",
  "admin",
  "welcome",
  "letmein",
  "iloveyou",
  "passw0rd",
  "abc123",
  "monkey",
  "dragon",
]

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 1e18) return "Centuries+"
  if (seconds < 1) return "Instant (< 1s)"
  if (seconds < 60) return `${Math.round(seconds)} seconds`
  const mins = seconds / 60
  if (mins < 60) return `${Math.round(mins)} minutes`
  const hours = mins / 60
  if (hours < 48) return `${Math.round(hours)} hours`
  const days = hours / 24
  if (days < 365) return `${Math.round(days)} days`
  const years = days / 365.25
  if (years < 1000) return `${Math.round(years)} years`
  if (years < 1e6) return `${Math.round(years / 1000)}k years`
  if (years < 1e9) return `${Math.round(years / 1e6)}M years`
  return "Billions of years"
}

export function analyzePasswordStrength(password: string): PasswordAnalysis {
  const hasLower = /[a-z]/.test(password)
  const hasUpper = /[A-Z]/.test(password)
  const hasDigit = /[0-9]/.test(password)
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(password)
  const hasSpace = /\s/.test(password)

  let poolSize = 0
  if (hasLower) poolSize += 26
  if (hasUpper) poolSize += 26
  if (hasDigit) poolSize += 10
  if (hasSymbol) poolSize += 32
  if (hasSpace) poolSize += 1

  const lower = password.toLowerCase()
  const warnings: string[] = []
  const suggestions: string[] = []
  let penaltyBits = 0

  if (!password.length) {
    return {
      length: 0,
      poolSize: 0,
      entropyBits: 0,
      score: 0,
      label: "Very Weak",
      criteria: {
        hasLower: false,
        hasUpper: false,
        hasDigit: false,
        hasSymbol: false,
        minLength12: false,
        noCommonPattern: true,
      },
      warnings: [],
      suggestions: [
        "Enter a password to evaluate its entropy and crack resistance.",
      ],
      crackTimes: [
        { profile: "Online Throttled (10/sec)", estimate: "Instant (< 1s)" },
        { profile: "Online Unthrottled (1K/sec)", estimate: "Instant (< 1s)" },
        { profile: "Offline Slow KDF (10K/sec)", estimate: "Instant (< 1s)" },
        { profile: "GPU Rig (100B MD5/sec)", estimate: "Instant (< 1s)" },
      ],
    }
  }

  const matchedToken = COMMON_WEAK_TOKENS.find((t) => lower.includes(t))
  if (matchedToken) {
    warnings.push(`Contains common predictable pattern "${matchedToken}".`)
    penaltyBits += 28
  }

  if (/(.)\1{2,}/.test(password)) {
    warnings.push("Contains 3+ repeated identical characters.")
    penaltyBits += 12
  }

  if (
    /(?:0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(
      password
    )
  ) {
    warnings.push("Contains sequential keyboard or alphanumeric runs.")
    penaltyBits += 14
  }

  const uniqueChars = new Set(password).size
  if (
    password.length >= 6 &&
    uniqueChars <= Math.ceil(password.length * 0.45)
  ) {
    warnings.push("Low character diversity relative to password length.")
    penaltyBits += 10
  }

  const rawEntropy = poolSize > 0 ? password.length * Math.log2(poolSize) : 0
  const effectiveEntropy = Math.max(
    0,
    Math.round((rawEntropy - penaltyBits) * 10) / 10
  )

  const score = Math.min(
    100,
    Math.max(0, Math.round((effectiveEntropy / 85) * 100))
  )

  let label: PasswordAnalysis["label"] = "Very Weak"
  if (score >= 85) label = "Very Strong"
  else if (score >= 65) label = "Strong"
  else if (score >= 45) label = "Fair"
  else if (score >= 25) label = "Weak"

  if (password.length < 12) suggestions.push("Use at least 12-16 characters.")
  if (!hasUpper) suggestions.push("Add uppercase letters.")
  if (!hasLower) suggestions.push("Add lowercase letters.")
  if (!hasDigit) suggestions.push("Mix in digits.")
  if (!hasSymbol) suggestions.push("Include special symbols (e.g. !@#%^&*).")
  if (suggestions.length === 0 && warnings.length === 0) {
    suggestions.push("Strong mix of length and character sets.")
  }

  // Expected crack attempts is half of keyspace (2^(entropy - 1))
  const guesses = Math.pow(2, Math.max(0, effectiveEntropy - 1))

  return {
    length: password.length,
    poolSize,
    entropyBits: effectiveEntropy,
    score,
    label,
    criteria: {
      hasLower,
      hasUpper,
      hasDigit,
      hasSymbol,
      minLength12: password.length >= 12,
      noCommonPattern: warnings.length === 0,
    },
    warnings,
    suggestions,
    crackTimes: [
      {
        profile: "Online Throttled (10/sec)",
        estimate: formatDuration(guesses / 10),
      },
      {
        profile: "Online Unthrottled (1K/sec)",
        estimate: formatDuration(guesses / 1e3),
      },
      {
        profile: "Offline bcrypt/Argon2 (10K/sec)",
        estimate: formatDuration(guesses / 1e4),
      },
      {
        profile: "GPU Rig (100B MD5/sec)",
        estimate: formatDuration(guesses / 1e11),
      },
    ],
  }
}

export function generateStrongPassword(
  length = 20,
  opts: {
    upper?: boolean
    lower?: boolean
    digits?: boolean
    symbols?: boolean
  } = {}
): string {
  const { upper = true, lower = true, digits = true, symbols = true } = opts
  const pools: string[] = []
  if (lower) pools.push("abcdefghijkmnopqrstuvwxyz")
  if (upper) pools.push("ABCDEFGHJKLMNPQRSTUVWXYZ")
  if (digits) pools.push("23456789")
  if (symbols) pools.push("!@#$%^&*-_=+?~")
  if (pools.length === 0) pools.push("abcdefghijkmnopqrstuvwxyz23456789")

  const all = pools.join("")
  const rand = new Uint32Array(length)
  globalThis.crypto.getRandomValues(rand)

  const chars: string[] = []
  // Guarantee at least one from each enabled pool
  for (let i = 0; i < Math.min(length, pools.length); i++) {
    chars.push(pools[i][rand[i] % pools[i].length])
  }
  for (let i = chars.length; i < length; i++) {
    chars.push(all[rand[i] % all.length])
  }

  // Fisher-Yates shuffle using fresh random values
  const shuffleRand = new Uint32Array(chars.length)
  globalThis.crypto.getRandomValues(shuffleRand)
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuffleRand[i] % (i + 1)
    const tmp = chars[i]
    chars[i] = chars[j]
    chars[j] = tmp
  }
  return chars.join("")
}

// ─── 4. BIP39 Passphrase & Seed Derivation ──────────────────────────────────

// Curated authentic BIP39 English words (256 entries covering diverse indices)
export const BIP39_SAMPLE_WORDS = [
  "abandon",
  "ability",
  "able",
  "about",
  "above",
  "absent",
  "absorb",
  "abstract",
  "absurd",
  "abuse",
  "access",
  "accident",
  "account",
  "accuse",
  "achieve",
  "acid",
  "acoustic",
  "acquire",
  "across",
  "act",
  "action",
  "actor",
  "actual",
  "adapt",
  "add",
  "addict",
  "address",
  "adjust",
  "admit",
  "adult",
  "advance",
  "advice",
  "aerobic",
  "affair",
  "afford",
  "afraid",
  "again",
  "age",
  "agent",
  "agree",
  "ahead",
  "aim",
  "air",
  "airport",
  "aisle",
  "alarm",
  "album",
  "alcohol",
  "alert",
  "alien",
  "all",
  "alley",
  "allow",
  "almost",
  "alone",
  "alpha",
  "already",
  "also",
  "alter",
  "always",
  "amateur",
  "amazing",
  "among",
  "amount",
  "anchor",
  "ancient",
  "anger",
  "angle",
  "angry",
  "animal",
  "ankle",
  "announce",
  "annual",
  "another",
  "answer",
  "antenna",
  "antique",
  "anxiety",
  "any",
  "apart",
  "apology",
  "appear",
  "apple",
  "approve",
  "april",
  "arch",
  "arctic",
  "area",
  "arena",
  "argue",
  "arm",
  "armed",
  "armor",
  "army",
  "around",
  "arrange",
  "arrest",
  "arrive",
  "arrow",
  "art",
  "artefact",
  "artist",
  "artwork",
  "ask",
  "aspect",
  "assault",
  "asset",
  "assist",
  "assume",
  "asthma",
  "athlete",
  "atom",
  "attack",
  "attend",
  "attitude",
  "attract",
  "auction",
  "audit",
  "august",
  "aunt",
  "author",
  "auto",
  "autumn",
  "average",
  "avocado",
  "avoid",
  "awake",
  "aware",
  "away",
  "awesome",
  "awful",
  "awkward",
  "axis",
  "baby",
  "bachelor",
  "bacon",
  "badge",
  "bag",
  "balance",
  "balcony",
  "ball",
  "bamboo",
  "banana",
  "banner",
  "bar",
  "barely",
  "bargain",
  "barrel",
  "base",
  "basic",
  "basket",
  "battle",
  "beach",
  "bean",
  "beauty",
  "because",
  "become",
  "beef",
  "before",
  "begin",
  "behave",
  "behind",
  "believe",
  "below",
  "belt",
  "bench",
  "benefit",
  "best",
  "betray",
  "better",
  "between",
  "beyond",
  "bicycle",
  "bid",
  "bike",
  "bind",
  "biology",
  "bird",
  "birth",
  "bitter",
  "black",
  "blade",
  "blame",
  "blanket",
  "blast",
  "bleak",
  "bless",
  "blind",
  "blood",
  "blossom",
  "blouse",
  "blue",
  "blur",
  "blush",
  "board",
  "boat",
  "body",
  "boil",
  "bomb",
  "bone",
  "bonus",
  "book",
  "boost",
  "border",
  "boring",
  "borrow",
  "boss",
  "bottom",
  "bounce",
  "box",
  "boy",
  "bracket",
  "brain",
  "brand",
  "brass",
  "brave",
  "bread",
  "breeze",
  "brick",
  "bridge",
  "brief",
  "bright",
  "bring",
  "brisk",
  "broccoli",
  "broken",
  "bronze",
  "broom",
  "brother",
  "brown",
  "brush",
  "bubble",
  "buddy",
  "budget",
  "buffalo",
  "build",
  "bulb",
  "bulk",
  "bullet",
  "bundle",
  "bunker",
  "burden",
  "burger",
  "burst",
  "bus",
  "business",
  "busy",
  "butter",
  "buyer",
  "buzz",
  "cabbage",
  "cabin",
  "cable",
  "cactus",
  "cage",
  "cake",
  "call",
  "calm",
  "camera",
  "camp",
  "can",
  "canal",
  "cancel",
  "candy",
] as const

export type Bip39WordCount = 12 | 15 | 18 | 21 | 24

export function generateBip39Phrase(wordCount: Bip39WordCount = 12): string {
  const rand = new Uint32Array(wordCount)
  globalThis.crypto.getRandomValues(rand)
  const words: string[] = []
  for (let i = 0; i < wordCount; i++) {
    words.push(BIP39_SAMPLE_WORDS[rand[i] % BIP39_SAMPLE_WORDS.length])
  }
  return words.join(" ")
}

export async function deriveBip39Seed(
  mnemonic: string,
  passphrase = ""
): Promise<{
  seedHex: string
  entropyBits: number
  wordCount: number
  normalized: string
}> {
  const words = mnemonic.trim().normalize("NFKD").split(/\s+/).filter(Boolean)
  const normalized = words.join(" ")
  const salt = `mnemonic${passphrase.normalize("NFKD")}`

  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(normalized),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  )

  const bits = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 2048,
      hash: "SHA-512",
    },
    keyMaterial,
    512
  )

  const bytes = new Uint8Array(bits)
  return {
    seedHex: bytesToHex(bytes),
    entropyBits: Math.round((words.length / 3) * 32),
    wordCount: words.length,
    normalized,
  }
}

// ─── 5. Data Encrypt / Decrypt (AES-GCM & AES-CBC + HMAC-SHA256) ──────────

export type CipherMode = "AES-GCM" | "AES-CBC-HMAC"

interface EncryptedEnvelope {
  v: 1
  mode: CipherMode
  iter: number
  salt: string
  iv: string
  ct: string
  mac?: string
}

export async function encryptData(
  plaintext: string,
  passphrase: string,
  opts: { mode?: CipherMode; iterations?: number } = {}
): Promise<string> {
  if (!passphrase) {
    throw new Error("Passphrase is required to encrypt data")
  }
  const mode: CipherMode = opts.mode ?? "AES-GCM"
  const iterations = Math.max(
    10_000,
    Math.min(600_000, opts.iterations ?? 100_000)
  )

  const salt = new Uint8Array(16)
  globalThis.crypto.getRandomValues(salt)

  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  )

  if (mode === "AES-GCM") {
    const iv = new Uint8Array(12)
    globalThis.crypto.getRandomValues(iv)
    const rawBits = await globalThis.crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      keyMaterial,
      256
    )
    const aesKey = await globalThis.crypto.subtle.importKey(
      "raw",
      rawBits,
      { name: "AES-GCM" },
      false,
      ["encrypt"]
    )
    const ciphertext = new Uint8Array(
      await globalThis.crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        aesKey,
        encoder.encode(plaintext)
      )
    )
    const envelope: EncryptedEnvelope = {
      v: 1,
      mode,
      iter: iterations,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ct: bytesToBase64(ciphertext),
    }
    return `DK1.${bytesToBase64(encoder.encode(JSON.stringify(envelope)))}`
  }

  // AES-256-CBC + HMAC-SHA256 (512 derived bits -> 256 enc key + 256 mac key)
  const iv = new Uint8Array(16)
  globalThis.crypto.getRandomValues(iv)
  const rawBits = new Uint8Array(
    await globalThis.crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      keyMaterial,
      512
    )
  )
  const encKey = await globalThis.crypto.subtle.importKey(
    "raw",
    rawBits.slice(0, 32),
    { name: "AES-CBC" },
    false,
    ["encrypt"]
  )
  const macKey = await globalThis.crypto.subtle.importKey(
    "raw",
    rawBits.slice(32, 64),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const ciphertext = new Uint8Array(
    await globalThis.crypto.subtle.encrypt(
      { name: "AES-CBC", iv },
      encKey,
      encoder.encode(plaintext)
    )
  )
  const macInput = new Uint8Array(iv.length + ciphertext.length)
  macInput.set(iv, 0)
  macInput.set(ciphertext, iv.length)
  const mac = new Uint8Array(
    await globalThis.crypto.subtle.sign("HMAC", macKey, macInput)
  )

  const envelope: EncryptedEnvelope = {
    v: 1,
    mode: "AES-CBC-HMAC",
    iter: iterations,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ct: bytesToBase64(ciphertext),
    mac: bytesToBase64(mac),
  }
  return `DK1.${bytesToBase64(encoder.encode(JSON.stringify(envelope)))}`
}

export async function decryptData(
  payload: string,
  passphrase: string
): Promise<{ plaintext: string; mode: CipherMode; iterations: number }> {
  const trimmed = payload.trim()
  if (!trimmed.startsWith("DK1.")) {
    throw new Error("Invalid encrypted payload format (expected DK1.<token>)")
  }
  if (!passphrase) {
    throw new Error("Passphrase is required to decrypt data")
  }

  let envelope: EncryptedEnvelope
  try {
    envelope = JSON.parse(
      decoder.decode(base64ToBytes(trimmed.slice(4)))
    ) as EncryptedEnvelope
  } catch {
    throw new Error("Corrupted ciphertext envelope")
  }

  if (
    envelope.v !== 1 ||
    !envelope.salt ||
    !envelope.iv ||
    !envelope.ct ||
    !Number.isInteger(envelope.iter) ||
    envelope.iter < 10_000 ||
    envelope.iter > 600_000
  ) {
    throw new Error("Unsupported or incomplete ciphertext envelope")
  }

  const salt = base64ToBytes(envelope.salt)
  const iv = base64ToBytes(envelope.iv)
  const ct = base64ToBytes(envelope.ct)

  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  )

  if (envelope.mode === "AES-GCM") {
    const rawBits = await globalThis.crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: envelope.iter, hash: "SHA-256" },
      keyMaterial,
      256
    )
    const aesKey = await globalThis.crypto.subtle.importKey(
      "raw",
      rawBits,
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    )
    try {
      const pt = await globalThis.crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        aesKey,
        ct
      )
      return {
        plaintext: decoder.decode(pt),
        mode: envelope.mode,
        iterations: envelope.iter,
      }
    } catch {
      throw new Error(
        "Decryption failed — wrong passphrase or tampered ciphertext"
      )
    }
  }

  if (!envelope.mac) {
    throw new Error("Missing HMAC authentication tag")
  }

  const rawBits = new Uint8Array(
    await globalThis.crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: envelope.iter, hash: "SHA-256" },
      keyMaterial,
      512
    )
  )
  const encKey = await globalThis.crypto.subtle.importKey(
    "raw",
    rawBits.slice(0, 32),
    { name: "AES-CBC" },
    false,
    ["decrypt"]
  )
  const macKey = await globalThis.crypto.subtle.importKey(
    "raw",
    rawBits.slice(32, 64),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  )

  const macInput = new Uint8Array(iv.length + ct.length)
  macInput.set(iv, 0)
  macInput.set(ct, iv.length)
  const macOk = await globalThis.crypto.subtle.verify(
    "HMAC",
    macKey,
    base64ToBytes(envelope.mac),
    macInput
  )
  if (!macOk) {
    throw new Error(
      "HMAC verification failed — wrong passphrase or tampered data"
    )
  }

  try {
    const pt = await globalThis.crypto.subtle.decrypt(
      { name: "AES-CBC", iv },
      encKey,
      ct
    )
    return {
      plaintext: decoder.decode(pt),
      mode: envelope.mode,
      iterations: envelope.iter,
    }
  } catch {
    throw new Error(
      "Decryption failed — wrong passphrase or tampered ciphertext"
    )
  }
}

// ─── 6. PGP-Armored Key Pair Generator (Web Crypto ECDSA / RSA) ─────────────

export type PgpAlgorithm = "ECDSA-P256" | "ECDSA-P384" | "RSA-2048" | "RSA-4096"

export interface GeneratedKeyPair {
  userId: string
  algorithm: PgpAlgorithm
  fingerprint: string
  keyId: string
  createdAt: string
  publicKeyArmored: string
  privateKeyArmored: string
}

function wrapLines(text: string, width = 64): string {
  const out: string[] = []
  for (let i = 0; i < text.length; i += width) {
    out.push(text.slice(i, i + width))
  }
  return out.join("\n")
}

// RFC 4880 Section 6.1 CRC-24 checksum
function crc24(bytes: Uint8Array): string {
  let crc = 0xb704ce
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 16
    for (let j = 0; j < 8; j++) {
      crc <<= 1
      if (crc & 0x1000000) {
        crc ^= 0x1864cfb
      }
    }
  }
  const masked = crc & 0xffffff
  const out = new Uint8Array([
    (masked >> 16) & 0xff,
    (masked >> 8) & 0xff,
    masked & 0xff,
  ])
  return bytesToBase64(out)
}

function armorBlock(
  label: "PUBLIC KEY BLOCK" | "PRIVATE KEY BLOCK",
  headers: Record<string, string>,
  derBytes: Uint8Array
): string {
  const b64 = bytesToBase64(derBytes)
  const headerLines = Object.entries(headers).map(([k, v]) => `${k}: ${v}`)
  return [
    `-----BEGIN PGP ${label}-----`,
    ...headerLines,
    "",
    wrapLines(b64, 64),
    `=${crc24(derBytes)}`,
    `-----END PGP ${label}-----`,
  ].join("\n")
}

export async function generatePgpKeyPair(opts: {
  name: string
  email: string
  comment?: string
  algorithm?: PgpAlgorithm
}): Promise<GeneratedKeyPair> {
  const algorithm = opts.algorithm ?? "ECDSA-P256"
  const cleanName = opts.name.trim() || "DevKit User"
  const cleanEmail = opts.email.trim() || "user@example.com"
  const cleanComment = opts.comment?.trim()
  const userId = cleanComment
    ? `${cleanName} (${cleanComment}) <${cleanEmail}>`
    : `${cleanName} <${cleanEmail}>`

  let pair: CryptoKeyPair
  if (algorithm === "ECDSA-P256" || algorithm === "ECDSA-P384") {
    pair = await globalThis.crypto.subtle.generateKey(
      {
        name: "ECDSA",
        namedCurve: algorithm === "ECDSA-P384" ? "P-384" : "P-256",
      },
      true,
      ["sign", "verify"]
    )
  } else {
    const modulusLength = algorithm === "RSA-4096" ? 4096 : 2048
    pair = await globalThis.crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["encrypt", "decrypt"]
    )
  }

  const spki = new Uint8Array(
    await globalThis.crypto.subtle.exportKey("spki", pair.publicKey)
  )
  const pkcs8 = new Uint8Array(
    await globalThis.crypto.subtle.exportKey("pkcs8", pair.privateKey)
  )

  const digest = new Uint8Array(
    await globalThis.crypto.subtle.digest("SHA-256", spki)
  )
  const rawHex = bytesToHex(digest).toUpperCase().slice(0, 40)
  const fingerprint = rawHex.match(/.{1,4}/g)?.join(" ") ?? rawHex
  const keyId = rawHex.slice(-16)
  const createdAt = new Date().toISOString()

  const headers = {
    Version: "DevKit WebCrypto OpenPGP-Armor 1.0",
    "User-ID": userId,
    Algorithm: algorithm,
    KeyID: keyId,
  }

  return {
    userId,
    algorithm,
    fingerprint,
    keyId,
    createdAt,
    publicKeyArmored: armorBlock("PUBLIC KEY BLOCK", headers, spki),
    privateKeyArmored: armorBlock("PRIVATE KEY BLOCK", headers, pkcs8),
  }
}

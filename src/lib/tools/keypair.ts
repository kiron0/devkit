export type KeyAlgorithmId =
  "RS256" | "PS256" | "RSA-OAEP-256" | "ES256" | "ES384" | "ES512" | "EdDSA"

export type RsaModulus = 2048 | 3072 | 4096

export interface KeyAlgorithmOption {
  id: KeyAlgorithmId
  label: string
  family: "RSA" | "EC" | "OKP"
  usage: "sign" | "encrypt"
}

export const KEY_ALGORITHMS: KeyAlgorithmOption[] = [
  { id: "ES256", label: "ECDSA P-256 (ES256)", family: "EC", usage: "sign" },
  { id: "ES384", label: "ECDSA P-384 (ES384)", family: "EC", usage: "sign" },
  { id: "ES512", label: "ECDSA P-521 (ES512)", family: "EC", usage: "sign" },
  { id: "EdDSA", label: "Ed25519 (EdDSA)", family: "OKP", usage: "sign" },
  {
    id: "RS256",
    label: "RSA PKCS#1 v1.5 (RS256)",
    family: "RSA",
    usage: "sign",
  },
  { id: "PS256", label: "RSA-PSS (PS256)", family: "RSA", usage: "sign" },
  {
    id: "RSA-OAEP-256",
    label: "RSA-OAEP (encryption)",
    family: "RSA",
    usage: "encrypt",
  },
]

const EC_CURVES: Record<string, { curve: string; ssh: string }> = {
  ES256: { curve: "P-256", ssh: "nistp256" },
  ES384: { curve: "P-384", ssh: "nistp384" },
  ES512: { curve: "P-521", ssh: "nistp521" },
}

function generationParams(
  id: KeyAlgorithmId,
  modulus: RsaModulus
): {
  params: AlgorithmIdentifier | RsaHashedKeyGenParams | EcKeyGenParams
  usages: KeyUsage[]
} {
  const rsaBase = {
    modulusLength: modulus,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: "SHA-256",
  }
  switch (id) {
    case "RS256":
      return {
        params: { name: "RSASSA-PKCS1-v1_5", ...rsaBase },
        usages: ["sign", "verify"],
      }
    case "PS256":
      return {
        params: { name: "RSA-PSS", ...rsaBase },
        usages: ["sign", "verify"],
      }
    case "RSA-OAEP-256":
      return {
        params: { name: "RSA-OAEP", ...rsaBase },
        usages: ["encrypt", "decrypt"],
      }
    case "EdDSA":
      return { params: { name: "Ed25519" }, usages: ["sign", "verify"] }
    default:
      return {
        params: { name: "ECDSA", namedCurve: EC_CURVES[id].curve },
        usages: ["sign", "verify"],
      }
  }
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = ""
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

export function base64UrlToBytes(value: string): Uint8Array {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/")
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4)
  const binary = atob(padded)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i)
  return out
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

export function toPem(label: string, der: Uint8Array): string {
  const b64 = bytesToBase64(der)
  const lines = b64.match(/.{1,64}/g) ?? [b64]
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----`
}

function sshString(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(4 + bytes.length)
  new DataView(out.buffer).setUint32(0, bytes.length)
  out.set(bytes, 4)
  return out
}

function sshMpint(bytes: Uint8Array): Uint8Array {
  let start = 0
  while (start < bytes.length - 1 && bytes[start] === 0) start++
  let trimmed = bytes.subarray(start)
  if (trimmed[0] & 0x80) {
    const padded = new Uint8Array(trimmed.length + 1)
    padded.set(trimmed, 1)
    trimmed = padded
  }
  return sshString(trimmed)
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const p of parts) {
    out.set(p, offset)
    offset += p.length
  }
  return out
}

const utf8 = (s: string) => new TextEncoder().encode(s)

export function sshPublicKeyBlob(jwk: JsonWebKey): {
  type: string
  blob: Uint8Array
} {
  if (jwk.kty === "RSA" && jwk.n && jwk.e) {
    const type = "ssh-rsa"
    return {
      type,
      blob: concat([
        sshString(utf8(type)),
        sshMpint(base64UrlToBytes(jwk.e)),
        sshMpint(base64UrlToBytes(jwk.n)),
      ]),
    }
  }
  if (jwk.kty === "EC" && jwk.crv && jwk.x && jwk.y) {
    const curveName =
      jwk.crv === "P-256"
        ? "nistp256"
        : jwk.crv === "P-384"
          ? "nistp384"
          : jwk.crv === "P-521"
            ? "nistp521"
            : null
    if (!curveName) throw new Error(`Unsupported curve ${jwk.crv}`)
    const type = `ecdsa-sha2-${curveName}`
    const point = concat([
      new Uint8Array([4]),
      base64UrlToBytes(jwk.x),
      base64UrlToBytes(jwk.y),
    ])
    return {
      type,
      blob: concat([
        sshString(utf8(type)),
        sshString(utf8(curveName)),
        sshString(point),
      ]),
    }
  }
  if (jwk.kty === "OKP" && jwk.crv === "Ed25519" && jwk.x) {
    const type = "ssh-ed25519"
    return {
      type,
      blob: concat([sshString(utf8(type)), sshString(base64UrlToBytes(jwk.x))]),
    }
  }
  throw new Error("Key type has no OpenSSH public key encoding")
}

export function sshPublicKeyLine(jwk: JsonWebKey, comment = ""): string {
  const { type, blob } = sshPublicKeyBlob(jwk)
  const line = `${type} ${bytesToBase64(blob)}`
  return comment.trim() ? `${line} ${comment.trim()}` : line
}

export async function sshFingerprint(jwk: JsonWebKey): Promise<string> {
  const { blob } = sshPublicKeyBlob(jwk)
  const hash = new Uint8Array(
    await globalThis.crypto.subtle.digest("SHA-256", new Uint8Array(blob))
  )
  return `SHA256:${bytesToBase64(hash).replace(/=+$/, "")}`
}

export async function jwkThumbprint(jwk: JsonWebKey): Promise<string> {
  let canonical: string
  if (jwk.kty === "RSA") {
    canonical = JSON.stringify({ e: jwk.e, kty: jwk.kty, n: jwk.n })
  } else if (jwk.kty === "EC") {
    canonical = JSON.stringify({
      crv: jwk.crv,
      kty: jwk.kty,
      x: jwk.x,
      y: jwk.y,
    })
  } else if (jwk.kty === "OKP") {
    canonical = JSON.stringify({ crv: jwk.crv, kty: jwk.kty, x: jwk.x })
  } else {
    throw new Error("Unsupported JWK type")
  }
  const hash = new Uint8Array(
    await globalThis.crypto.subtle.digest("SHA-256", utf8(canonical))
  )
  return bytesToBase64Url(hash)
}

export interface GeneratedKeys {
  algorithm: KeyAlgorithmId
  publicPem: string
  privatePem: string
  publicJwk: JsonWebKey
  privateJwk: JsonWebKey
  sshPublicKey: string
  sshFingerprint: string
  thumbprint: string
  bits: number
}

export async function generateKeys(
  algorithm: KeyAlgorithmId,
  options: { modulus?: RsaModulus; comment?: string } = {}
): Promise<GeneratedKeys> {
  const modulus = options.modulus ?? 2048
  const { params, usages } = generationParams(algorithm, modulus)
  let pair: CryptoKeyPair
  try {
    pair = (await globalThis.crypto.subtle.generateKey(
      params,
      true,
      usages
    )) as CryptoKeyPair
  } catch {
    throw new Error(
      algorithm === "EdDSA"
        ? "This browser does not support Ed25519 in Web Crypto yet"
        : `Key generation failed for ${algorithm}`
    )
  }
  const subtle = globalThis.crypto.subtle
  const spki = new Uint8Array(await subtle.exportKey("spki", pair.publicKey))
  const pkcs8 = new Uint8Array(await subtle.exportKey("pkcs8", pair.privateKey))
  const publicJwk = await subtle.exportKey("jwk", pair.publicKey)
  const privateJwk = await subtle.exportKey("jwk", pair.privateKey)
  const thumbprint = await jwkThumbprint(publicJwk)
  const alg = algorithm
  const use = usages.includes("sign") ? "sig" : "enc"
  const decoratedPublic: JsonWebKey & { kid?: string; use?: string } = {
    ...publicJwk,
    alg,
    use,
    kid: thumbprint,
  }
  delete decoratedPublic.key_ops
  delete decoratedPublic.ext
  const decoratedPrivate: JsonWebKey & { kid?: string; use?: string } = {
    ...privateJwk,
    alg,
    use,
    kid: thumbprint,
  }
  delete decoratedPrivate.key_ops
  delete decoratedPrivate.ext
  const canSsh = algorithm !== "RSA-OAEP-256"
  const bits =
    publicJwk.kty === "RSA"
      ? modulus
      : algorithm === "EdDSA"
        ? 256
        : algorithm === "ES384"
          ? 384
          : algorithm === "ES512"
            ? 521
            : 256
  return {
    algorithm,
    publicPem: toPem("PUBLIC KEY", spki),
    privatePem: toPem("PRIVATE KEY", pkcs8),
    publicJwk: decoratedPublic,
    privateJwk: decoratedPrivate,
    sshPublicKey: canSsh ? sshPublicKeyLine(publicJwk, options.comment) : "",
    sshFingerprint: canSsh ? await sshFingerprint(publicJwk) : "",
    thumbprint,
    bits,
  }
}

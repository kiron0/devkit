export type PgpAlgorithm =
  "Ed25519" | "ECDSA-P256" | "ECDSA-P384" | "RSA-3072" | "RSA-4096"

export interface GeneratedKeyPair {
  userId: string
  algorithm: PgpAlgorithm
  fingerprint: string
  keyId: string
  createdAt: string
  expiresAt: string | null
  isEncrypted: boolean
  publicKeyArmored: string
  privateKeyArmored: string
  revocationCertificate: string
}

export interface PgpKeyRequest {
  name: string
  email: string
  comment?: string
  algorithm?: PgpAlgorithm
  passphrase?: string
  expiresInDays?: number
}

const ECC_CURVES = {
  Ed25519: "ed25519Legacy",
  "ECDSA-P256": "nistP256",
  "ECDSA-P384": "nistP384",
} as const

export async function generatePgpKeyPair(
  request: PgpKeyRequest
): Promise<GeneratedKeyPair> {
  const openpgp = await import("openpgp")
  const name = request.name.trim()
  const email = request.email.trim()
  const comment = request.comment?.trim()
  if (!name && !email) throw new Error("Enter a name or an email address")
  if (/[()<>]/.test(comment ?? "")) {
    throw new Error("The comment cannot contain ( ) < or >")
  }

  const algorithm = request.algorithm ?? "Ed25519"
  const shared = {
    userIDs: [
      {
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(comment ? { comment } : {}),
      },
    ],
    passphrase: request.passphrase || undefined,
    keyExpirationTime: (request.expiresInDays ?? 0) * 86400,
    format: "object" as const,
  }
  const { privateKey, publicKey, revocationCertificate } =
    algorithm === "RSA-3072" || algorithm === "RSA-4096"
      ? await openpgp.generateKey({
          ...shared,
          type: "rsa",
          rsaBits: algorithm === "RSA-4096" ? 4096 : 3072,
        })
      : await openpgp.generateKey({
          ...shared,
          type: "ecc",
          curve: ECC_CURVES[algorithm],
        })

  const expiration = await publicKey.getExpirationTime()
  return {
    userId: publicKey.getUserIDs()[0],
    algorithm,
    fingerprint: (
      publicKey.getFingerprint().toUpperCase().match(/.{4}/g) ?? []
    ).join(" "),
    keyId: publicKey.getKeyID().toHex().toUpperCase(),
    createdAt: publicKey.getCreationTime().toISOString(),
    expiresAt: expiration instanceof Date ? expiration.toISOString() : null,
    isEncrypted: Boolean(request.passphrase),
    publicKeyArmored: publicKey.armor(),
    privateKeyArmored: privateKey.armor(),
    revocationCertificate,
  }
}

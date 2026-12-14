import { readFileSync } from "node:fs"
import path from "node:path"

import { buildIban, formatIban, validateIban } from "@/lib/tools/iban"
import {
  generateKeys,
  jwkThumbprint,
  sshFingerprint,
  sshPublicKeyLine,
} from "@/lib/tools/keypair"
import {
  base32Decode,
  base32Encode,
  buildOtpAuthUri,
  generateHotp,
  generateTotp,
  parseOtpAuthUri,
  verifyHotp,
  verifyTotp,
} from "@/lib/tools/otp"
import {
  decodePemInput,
  digestHex,
  getValidityStatus,
  spkiPin,
  type DecodedCertificate,
} from "@/lib/tools/x509"

const fixture = (name: string) =>
  readFileSync(path.join(import.meta.dirname, "..", "fixtures", name), "utf8")

const ascii = (s: string) => new TextEncoder().encode(s)

describe("otp", () => {
  test("base32 round-trips and matches RFC 4648 vectors", () => {
    expect(base32Encode(ascii("foobar"))).toBe("MZXW6YTBOI")
    expect(new TextDecoder().decode(base32Decode("mzxw 6ytb oi=="))).toBe(
      "foobar"
    )
    expect(() => base32Decode("ABC1")).toThrow("Invalid Base32 character '1'")
  })

  test("HOTP matches RFC 4226 appendix D", async () => {
    const key = ascii("12345678901234567890")
    const expected = ["755224", "287082", "359152", "969429", "338314"]
    for (let i = 0; i < expected.length; i++) {
      expect(await generateHotp(key, i)).toBe(expected[i])
    }
  })

  test("TOTP matches RFC 6238 appendix B for all hashes", async () => {
    const sha1 = ascii("12345678901234567890")
    const sha256 = ascii("12345678901234567890123456789012")
    const sha512 = ascii(
      "1234567890123456789012345678901234567890123456789012345678901234"
    )
    const at = (s: number) => ({ timestampMs: s * 1000, digits: 8 })
    expect((await generateTotp(sha1, at(59))).code).toBe("94287082")
    expect((await generateTotp(sha1, at(1111111109))).code).toBe("07081804")
    expect((await generateTotp(sha1, at(20000000000))).code).toBe("65353130")
    expect(
      (await generateTotp(sha256, { ...at(59), algorithm: "SHA-256" })).code
    ).toBe("46119246")
    expect(
      (await generateTotp(sha512, { ...at(59), algorithm: "SHA-512" })).code
    ).toBe("90693936")
    const r = await generateTotp(sha1, { timestampMs: 59000 })
    expect(r.remainingSeconds).toBe(1)
    expect(r.counter).toBe(1)
  })

  test("verification accepts drift within the window", async () => {
    const key = ascii("12345678901234567890")
    const prev = await generateTotp(key, { timestampMs: 1_000_000 - 30_000 })
    const ok = await verifyTotp(key, prev.code, { timestampMs: 1_000_000 })
    expect(ok).toEqual({ valid: true, drift: -1 })
    const strict = await verifyTotp(key, prev.code, {
      timestampMs: 1_000_000,
      window: 0,
    })
    expect(strict.valid).toBe(false)
    expect(await verifyHotp(key, "969429", 0)).toEqual({
      valid: true,
      drift: 3,
    })
  })

  test("otpauth URIs build and parse", () => {
    const uri = buildOtpAuthUri({
      type: "totp",
      secret: "JBSW Y3DP EHPK 3PXP",
      account: "ana@example.com",
      issuer: "Acme Co",
      digits: 6,
      period: 30,
    })
    expect(uri).toBe(
      "otpauth://totp/Acme%20Co:ana%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Acme%20Co&algorithm=SHA1&digits=6&period=30"
    )
    const parsed = parseOtpAuthUri(uri)
    expect(parsed).toMatchObject({
      type: "totp",
      account: "ana@example.com",
      issuer: "Acme Co",
      secret: "JBSWY3DPEHPK3PXP",
      algorithm: "SHA-1",
    })
    expect(() => parseOtpAuthUri("https://example.com")).toThrow()
  })
})

describe("x509", () => {
  test("decodes an EC certificate made by openssl", async () => {
    const [cert] = decodePemInput(
      fixture("x509-ec-cert.crt")
    ) as DecodedCertificate[]
    expect(cert.kind).toBe("certificate")
    expect(cert.version).toBe(3)
    expect(cert.serialNumber).toBe("1A:2B:3C")
    expect(cert.signatureAlgorithm).toBe("ECDSA with SHA-256")
    expect(cert.subject.map((e) => `${e.name}=${e.value}`)).toEqual([
      "C=US",
      "O=DevKit Labs",
      "CN=example.test",
    ])
    expect(cert.selfSigned).toBe(true)
    expect(cert.isCa).toBe(true)
    expect(cert.publicKey).toMatchObject({
      algorithm: "EC",
      curve: "P-256",
      bits: 256,
    })
    expect(cert.subjectAltNames).toEqual([
      { type: "DNS", value: "example.test" },
      { type: "DNS", value: "www.example.test" },
      { type: "IP", value: "127.0.0.1" },
      { type: "Email", value: "ops@example.test" },
    ])
    const ku = cert.extensions.find((e) => e.name === "Key Usage")
    expect(ku).toMatchObject({ critical: true, values: ["Digital Signature"] })
    const eku = cert.extensions.find((e) => e.name === "Extended Key Usage")
    expect(eku?.values).toEqual([
      "TLS Web Server Authentication",
      "TLS Web Client Authentication",
    ])
    expect(cert.notBefore.toISOString()).toBe("2026-12-14T17:29:28.000Z")
    expect(cert.notAfter.toISOString()).toBe("2036-12-11T17:29:28.000Z")
    expect(await digestHex("SHA-256", cert.der)).toBe(
      "0D:6D:EE:A6:93:33:54:AF:7E:65:5A:7A:45:46:A2:0E:64:14:51:C5:A4:87:14:6A:DC:19:B1:9C:7F:89:E3:CB"
    )
    expect(await digestHex("SHA-1", cert.der)).toBe(
      "F6:31:C2:84:98:DD:4F:9E:7C:4C:65:26:8E:48:5D:C0:49:DE:CB:98"
    )
    expect(await spkiPin(cert.publicKey.spki)).toBe(
      "5y6jyQU4R23W7O0tB0B9iwZrLVRQG51vhF1QyrSVHa0="
    )
    expect(getValidityStatus(cert, new Date("2027-12-14T17:29:28Z"))).toEqual({
      state: "valid",
      days: 3285,
    })
    expect(getValidityStatus(cert, new Date("2040-01-01")).state).toBe(
      "expired"
    )
  })

  test("decodes an RSA certificate request", () => {
    const [csr] = decodePemInput(fixture("x509-rsa.csr"))
    expect(csr.kind).toBe("csr")
    expect(csr.publicKey).toMatchObject({
      algorithm: "RSA",
      bits: 2048,
      exponent: 65537,
    })
    expect(csr.signatureAlgorithm).toBe("SHA-256 with RSA")
    expect(csr.subjectAltNames).toEqual([
      { type: "DNS", value: "api.example.test" },
    ])
    expect(csr.subject.find((e) => e.name === "ST")?.value).toBe("Berlin")
  })

  test("reports clear errors", () => {
    expect(() => decodePemInput("")).toThrow("No PEM data found")
    expect(() =>
      decodePemInput(
        "-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----"
      )
    ).toThrow("paste a CERTIFICATE")
    expect(() => decodePemInput("MAMCAQE=")).toThrow()
  })
})

describe("keypair", () => {
  const importSpki = async (
    spki: Uint8Array,
    alg: RsaHashedImportParams | EcKeyImportParams
  ) => {
    const key = await crypto.subtle.importKey(
      "spki",
      new Uint8Array(spki),
      alg,
      true,
      ["verify"]
    )
    return crypto.subtle.exportKey("jwk", key)
  }

  test("OpenSSH encoding matches ssh-keygen for EC and RSA keys", async () => {
    const [cert] = decodePemInput(fixture("x509-ec-cert.crt"))
    const ecJwk = await importSpki(cert.publicKey.spki, {
      name: "ECDSA",
      namedCurve: "P-256",
    })
    expect(sshPublicKeyLine(ecJwk)).toBe(
      "ecdsa-sha2-nistp256 AAAAE2VjZHNhLXNoYTItbmlzdHAyNTYAAAAIbmlzdHAyNTYAAABBBDK7H15WFaz5I2AkLB1sZgfSLK5SB9GVA2lBHsQZAKmBLlVpz/fl8KjC7zBZWZFajma0mEn7+RBIff2IIJ5QdlI="
    )
    expect(await sshFingerprint(ecJwk)).toBe(
      "SHA256:JHpXunKdJcz1UFwDTayJyOa2u7I+xMyXJZoRyM0bOus"
    )

    const [csr] = decodePemInput(fixture("x509-rsa.csr"))
    const rsaJwk = await importSpki(csr.publicKey.spki, {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
    })
    expect(sshPublicKeyLine(rsaJwk, "deploy")).toBe(
      "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC7YKYyHC7HpDCgcPa+yMSyZ3RDtbIUOf8PI6Rys2KnTeY0mHKfWC+is2Q313ZRXqJ+ciid63AXZalhsjc8qYu8H8FF5AB7ncIiQo6fRkIeBY7SqJ7uNNRlFdE/foverq6WPfIlk1mT5yoGQ7LjXW2kna6jRInFD8ENDSrAvl958+WkBdDYhA9VcacgsBlMDxZLaMUGpNVfOR5RsL7p5gqLg8oMQzkyNJzF6ZEvEQAP/oKicJO4BeoliqjNboWUlmok1YzjgyuWDEX8cWNAzD3//pSMmF0XW4CpjsUbo1IZ4y+tjmlLlesUS19wiNcIQenxsQmkrMe27gNJJRug7Mhf deploy"
    )
    expect(await sshFingerprint(rsaJwk)).toBe(
      "SHA256:67x5NCv++9LQXaaJGCyyG2DKHm1vbeZMJ3FxMxMTJbk"
    )
  })

  test("OpenSSH encoding matches ssh-keygen for Ed25519", async () => {
    const jwk: JsonWebKey = {
      kty: "OKP",
      crv: "Ed25519",
      x: "1QVYh0erDQdn_JQ4Zn4xusY3iXP01El2ZEQuteNwZ2Q",
    }
    expect(sshPublicKeyLine(jwk, "test")).toBe(
      "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAINUFWIdHqw0HZ/yUOGZ+MbrGN4lz9NRJdmRELrXjcGdk test"
    )
    expect(await sshFingerprint(jwk)).toBe(
      "SHA256:JhQs2c6VF8JlsYUFkUIdr3WUbnxgChk0bw3Ok/FmDiQ"
    )
  })

  test("JWK thumbprint matches RFC 7638 example", async () => {
    const jwk: JsonWebKey = {
      kty: "RSA",
      e: "AQAB",
      n: "0vx7agoebGcQSuuPiLJXZptN9nndrQmbXEps2aiAFbWhM78LhWx4cbbfAAtVT86zwu1RK7aPFFxuhDR1L6tSoc_BJECPebWKRXjBZCiFV4n3oknjhMstn64tZ_2W-5JsGY4Hc5n9yBXArwl93lqt7_RN5w6Cf0h4QyQ5v-65YGjQR0_FDW2QvzqY368QQMicAtaSqzs8KJZgnYb9c7d0zgdAZHzu6qMQvRL5hajrn1n91CbOpbISD08qNLyrdkt-bFTWhAI4vMQFh6WeZu0fM4lFd2NcRwr3XPksINHaQ-G_xBniIqbw0Ls1jF44-csFCur-kEgU8awapJzKnqDKgw",
    }
    expect(await jwkThumbprint(jwk)).toBe(
      "NzbLsXh8uDCcd-6MNwXF4W_7noWXFZAfHkxZsRGC9Xs"
    )
  })

  test("generates ES256 keys with every output", async () => {
    const keys = await generateKeys("ES256", { comment: "me@host" })
    expect(keys.publicPem).toMatch(/^-----BEGIN PUBLIC KEY-----\n/)
    expect(keys.privatePem).toMatch(/^-----BEGIN PRIVATE KEY-----\n/)
    expect(keys.publicJwk).toMatchObject({
      kty: "EC",
      crv: "P-256",
      alg: "ES256",
      use: "sig",
    })
    expect(keys.publicJwk).not.toHaveProperty("d")
    expect(keys.privateJwk).toHaveProperty("d")
    expect(keys.sshPublicKey).toMatch(/^ecdsa-sha2-nistp256 \S+ me@host$/)
    expect(keys.sshFingerprint).toMatch(/^SHA256:/)
  })
})

describe("iban", () => {
  test("validates known-good IBANs", () => {
    for (const iban of [
      "GB82 WEST 1234 5698 7654 32",
      "DE89370400440532013000",
      "NL91ABNA0417164300",
      "FR14 2004 1010 0505 0001 3M02 606",
      "iban: be68 5390 0754 7034",
    ]) {
      expect(validateIban(iban).valid).toBe(true)
    }
  })

  test("explains failures", () => {
    const bad = validateIban("GB82WEST12345698765433")
    expect(bad.valid).toBe(false)
    expect(bad.checks.find((c) => c.label === "Checksum (mod 97)")?.pass).toBe(
      false
    )
    const short = validateIban("DE8937040044053201300")
    expect(short.checks.find((c) => c.label === "Length")?.detail).toBe(
      "21 of 22 characters"
    )
    expect(
      validateIban("ZZ12345").checks.find((c) => c.label === "Country")?.pass
    ).toBe(false)
  })

  test("builds check digits and formats", () => {
    expect(buildIban("de", "370400440532013000")).toBe("DE89370400440532013000")
    expect(formatIban("gb82west12345698765432")).toBe(
      "GB82 WEST 1234 5698 7654 32"
    )
  })
})

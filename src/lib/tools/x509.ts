export interface Asn1Node {
  tagClass: number
  constructed: boolean
  tagNumber: number
  start: number
  headerLength: number
  length: number
  content: Uint8Array
  raw: Uint8Array
  children: Asn1Node[]
}

const TAG_INTEGER = 0x02
const TAG_OID = 0x06
const TAG_SEQUENCE = 0x10
const TAG_T61 = 0x14
const TAG_UTC_TIME = 0x17
const TAG_UNIVERSAL_STRING = 0x1c
const TAG_BMP = 0x1e
const TAG_BOOLEAN = 0x01

function parseNode(bytes: Uint8Array, offset: number, depth: number): Asn1Node {
  if (depth > 64) throw new Error("ASN.1 nesting is too deep")
  if (offset + 2 > bytes.length) throw new Error("Truncated ASN.1 header")
  const first = bytes[offset]
  const tagClass = first >> 6
  const constructed = (first & 0x20) !== 0
  let tagNumber = first & 0x1f
  let cursor = offset + 1
  if (tagNumber === 0x1f) {
    tagNumber = 0
    let b: number
    do {
      if (cursor >= bytes.length) throw new Error("Truncated ASN.1 tag")
      b = bytes[cursor++]
      tagNumber = tagNumber * 128 + (b & 0x7f)
    } while (b & 0x80)
  }
  if (cursor >= bytes.length) throw new Error("Truncated ASN.1 length")
  let length = bytes[cursor++]
  if (length === 0x80) {
    throw new Error("Indefinite-length encoding is not valid DER")
  }
  if (length & 0x80) {
    const count = length & 0x7f
    if (count > 4) throw new Error("ASN.1 length is too large")
    length = 0
    for (let i = 0; i < count; i++) {
      if (cursor >= bytes.length) throw new Error("Truncated ASN.1 length")
      length = length * 256 + bytes[cursor++]
    }
  }
  const headerLength = cursor - offset
  const end = cursor + length
  if (end > bytes.length) {
    throw new Error(
      `ASN.1 element at byte ${offset} claims ${length} bytes but only ${bytes.length - cursor} remain`
    )
  }
  const content = bytes.subarray(cursor, end)
  const children: Asn1Node[] = []
  if (constructed) {
    let childOffset = cursor
    while (childOffset < end) {
      const child = parseNode(bytes, childOffset, depth + 1)
      children.push(child)
      childOffset = child.start + child.headerLength + child.length
    }
  }
  return {
    tagClass,
    constructed,
    tagNumber,
    start: offset,
    headerLength,
    length,
    content,
    raw: bytes.subarray(offset, end),
    children,
  }
}

export function parseDer(bytes: Uint8Array): Asn1Node {
  const node = parseNode(bytes, 0, 0)
  if (node.raw.length !== bytes.length) {
    throw new Error("Trailing bytes after the ASN.1 structure")
  }
  return node
}

function isUniversal(node: Asn1Node | undefined, tag: number): boolean {
  return !!node && node.tagClass === 0 && node.tagNumber === tag
}

function isContext(node: Asn1Node | undefined, tag: number): boolean {
  return !!node && node.tagClass === 2 && node.tagNumber === tag
}

function requireTag(node: Asn1Node | undefined, tag: number, what: string) {
  if (!isUniversal(node, tag)) throw new Error(`Expected ${what}`)
  return node as Asn1Node
}

export function decodeOid(content: Uint8Array): string {
  if (content.length === 0) return ""
  const parts: number[] = []
  let value = 0
  let first = true
  for (const b of content) {
    value = value * 128 + (b & 0x7f)
    if (!(b & 0x80)) {
      if (first) {
        if (value < 40) parts.push(0, value)
        else if (value < 80) parts.push(1, value - 40)
        else parts.push(2, value - 80)
        first = false
      } else {
        parts.push(value)
      }
      value = 0
    }
  }
  return parts.join(".")
}

export const OID_NAMES: Record<string, string> = {
  "2.5.4.3": "CN",
  "2.5.4.4": "SN",
  "2.5.4.5": "serialNumber",
  "2.5.4.6": "C",
  "2.5.4.7": "L",
  "2.5.4.8": "ST",
  "2.5.4.9": "street",
  "2.5.4.10": "O",
  "2.5.4.11": "OU",
  "2.5.4.12": "title",
  "2.5.4.15": "businessCategory",
  "2.5.4.17": "postalCode",
  "2.5.4.42": "GN",
  "2.5.4.97": "organizationIdentifier",
  "1.2.840.113549.1.9.1": "emailAddress",
  "0.9.2342.19200300.100.1.25": "DC",
  "0.9.2342.19200300.100.1.1": "UID",
  "1.3.6.1.4.1.311.60.2.1.3": "jurisdictionC",
  "1.3.6.1.4.1.311.60.2.1.2": "jurisdictionST",
  "1.3.6.1.4.1.311.60.2.1.1": "jurisdictionL",
  "1.2.840.113549.1.1.1": "RSA",
  "1.2.840.113549.1.1.4": "MD5 with RSA",
  "1.2.840.113549.1.1.5": "SHA-1 with RSA",
  "1.2.840.113549.1.1.10": "RSASSA-PSS",
  "1.2.840.113549.1.1.11": "SHA-256 with RSA",
  "1.2.840.113549.1.1.12": "SHA-384 with RSA",
  "1.2.840.113549.1.1.13": "SHA-512 with RSA",
  "1.2.840.10045.2.1": "EC",
  "1.2.840.10045.4.1": "ECDSA with SHA-1",
  "1.2.840.10045.4.3.2": "ECDSA with SHA-256",
  "1.2.840.10045.4.3.3": "ECDSA with SHA-384",
  "1.2.840.10045.4.3.4": "ECDSA with SHA-512",
  "1.2.840.10045.3.1.7": "P-256",
  "1.3.132.0.34": "P-384",
  "1.3.132.0.35": "P-521",
  "1.3.132.0.10": "secp256k1",
  "1.3.101.110": "X25519",
  "1.3.101.111": "X448",
  "1.3.101.112": "Ed25519",
  "1.3.101.113": "Ed448",
  "2.5.29.14": "Subject Key Identifier",
  "2.5.29.15": "Key Usage",
  "2.5.29.17": "Subject Alternative Name",
  "2.5.29.18": "Issuer Alternative Name",
  "2.5.29.19": "Basic Constraints",
  "2.5.29.31": "CRL Distribution Points",
  "2.5.29.32": "Certificate Policies",
  "2.5.29.35": "Authority Key Identifier",
  "2.5.29.37": "Extended Key Usage",
  "1.3.6.1.5.5.7.1.1": "Authority Information Access",
  "1.3.6.1.4.1.11129.2.4.2": "Signed Certificate Timestamps",
  "1.3.6.1.5.5.7.3.1": "TLS Web Server Authentication",
  "1.3.6.1.5.5.7.3.2": "TLS Web Client Authentication",
  "1.3.6.1.5.5.7.3.3": "Code Signing",
  "1.3.6.1.5.5.7.3.4": "Email Protection",
  "1.3.6.1.5.5.7.3.8": "Time Stamping",
  "1.3.6.1.5.5.7.3.9": "OCSP Signing",
  "1.3.6.1.5.5.7.48.1": "OCSP",
  "1.3.6.1.5.5.7.48.2": "CA Issuers",
  "2.23.140.1.2.1": "Domain Validated",
  "2.23.140.1.2.2": "Organization Validated",
  "2.23.140.1.2.3": "Individual Validated",
  "2.23.140.1.1": "Extended Validation",
  "1.2.840.113549.1.9.14": "Extension Request",
}

const CURVE_BITS: Record<string, number> = {
  "P-256": 256,
  "P-384": 384,
  "P-521": 521,
  secp256k1: 256,
}

export function oidName(oid: string): string {
  return OID_NAMES[oid] ?? oid
}

function decodeString(node: Asn1Node): string {
  const bytes = node.content
  switch (node.tagNumber) {
    case TAG_BMP: {
      let out = ""
      for (let i = 0; i + 1 < bytes.length; i += 2) {
        out += String.fromCharCode((bytes[i] << 8) | bytes[i + 1])
      }
      return out
    }
    case TAG_UNIVERSAL_STRING: {
      let out = ""
      for (let i = 0; i + 3 < bytes.length; i += 4) {
        out += String.fromCodePoint(
          ((bytes[i] << 24) |
            (bytes[i + 1] << 16) |
            (bytes[i + 2] << 8) |
            bytes[i + 3]) >>>
            0
        )
      }
      return out
    }
    case TAG_T61:
      return Array.from(bytes, (b) => String.fromCharCode(b)).join("")
    default:
      return new TextDecoder("utf-8", { fatal: false }).decode(bytes)
  }
}

export function toHex(bytes: Uint8Array, separator = ""): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join(separator)
    .toUpperCase()
}

function decodeTime(node: Asn1Node): Date {
  const text = new TextDecoder().decode(node.content)
  if (node.tagNumber === TAG_UTC_TIME) {
    const m = /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/.exec(text)
    if (!m) throw new Error(`Invalid UTCTime '${text}'`)
    const yy = Number(m[1])
    const year = yy >= 50 ? 1900 + yy : 2000 + yy
    return new Date(
      Date.UTC(
        year,
        Number(m[2]) - 1,
        Number(m[3]),
        Number(m[4]),
        Number(m[5]),
        Number(m[6] ?? 0)
      )
    )
  }
  const m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\.(\d+))?Z$/.exec(
    text
  )
  if (!m) throw new Error(`Invalid GeneralizedTime '${text}'`)
  return new Date(
    Date.UTC(
      Number(m[1]),
      Number(m[2]) - 1,
      Number(m[3]),
      Number(m[4]),
      Number(m[5]),
      Number(m[6]),
      m[7] ? Number(`0.${m[7]}`) * 1000 : 0
    )
  )
}

export interface DistinguishedNameEntry {
  oid: string
  name: string
  value: string
}

function decodeName(node: Asn1Node): DistinguishedNameEntry[] {
  requireTag(node, TAG_SEQUENCE, "Name SEQUENCE")
  const out: DistinguishedNameEntry[] = []
  for (const rdn of node.children) {
    for (const atv of rdn.children) {
      const oidNode = atv.children[0]
      const valueNode = atv.children[1]
      if (!oidNode || !valueNode) continue
      const oid = decodeOid(oidNode.content)
      out.push({ oid, name: oidName(oid), value: decodeString(valueNode) })
    }
  }
  return out
}

export function formatDistinguishedName(entries: DistinguishedNameEntry[]) {
  return entries
    .map((e) => `${e.name}=${e.value.replace(/([,+"\\<>;])/g, "\\$1")}`)
    .join(", ")
}

export interface PublicKeyInfo {
  algorithm: string
  curve?: string
  bits?: number
  exponent?: number
  spki: Uint8Array
}

function bitLength(bytes: Uint8Array): number {
  let i = 0
  while (i < bytes.length && bytes[i] === 0) i++
  if (i === bytes.length) return 0
  return (bytes.length - i - 1) * 8 + (32 - Math.clz32(bytes[i]))
}

function decodePublicKey(node: Asn1Node): PublicKeyInfo {
  requireTag(node, TAG_SEQUENCE, "SubjectPublicKeyInfo")
  const algId = node.children[0]
  const keyBits = node.children[1]
  const oid = decodeOid(algId.children[0].content)
  const algorithm = oidName(oid)
  const info: PublicKeyInfo = { algorithm, spki: node.raw }
  if (oid === "1.2.840.113549.1.1.1" && keyBits) {
    try {
      const rsa = parseDer(keyBits.content.subarray(1))
      info.bits = bitLength(rsa.children[0].content)
      const exp = rsa.children[1].content
      let e = 0
      for (const b of exp) e = e * 256 + b
      info.exponent = e
    } catch {
      info.bits = undefined
    }
  } else if (oid === "1.2.840.10045.2.1") {
    const params = algId.children[1]
    if (isUniversal(params, TAG_OID)) {
      info.curve = oidName(decodeOid(params.content))
      info.bits = CURVE_BITS[info.curve]
    }
  } else if (oid === "1.3.101.112" || oid === "1.3.101.110") {
    info.bits = 256
  } else if (oid === "1.3.101.113") {
    info.bits = 456
  } else if (oid === "1.3.101.111") {
    info.bits = 448
  }
  return info
}

export interface GeneralName {
  type: "DNS" | "IP" | "Email" | "URI" | "DirName" | "Other"
  value: string
}

function formatIp(bytes: Uint8Array): string {
  if (bytes.length === 4) return Array.from(bytes).join(".")
  if (bytes.length === 16) {
    const groups: string[] = []
    for (let i = 0; i < 16; i += 2) {
      groups.push(((bytes[i] << 8) | bytes[i + 1]).toString(16))
    }
    let bestStart = -1
    let bestLen = 0
    for (let i = 0; i < 8;) {
      if (groups[i] !== "0") {
        i++
        continue
      }
      let j = i
      while (j < 8 && groups[j] === "0") j++
      if (j - i > bestLen) {
        bestStart = i
        bestLen = j - i
      }
      i = j
    }
    if (bestLen < 2) return groups.join(":")
    return `${groups.slice(0, bestStart).join(":")}::${groups.slice(bestStart + bestLen).join(":")}`
  }
  return toHex(bytes, ":")
}

function decodeGeneralNames(node: Asn1Node): GeneralName[] {
  const out: GeneralName[] = []
  for (const gn of node.children) {
    if (gn.tagClass !== 2) continue
    const text = () => new TextDecoder().decode(gn.content)
    switch (gn.tagNumber) {
      case 1:
        out.push({ type: "Email", value: text() })
        break
      case 2:
        out.push({ type: "DNS", value: text() })
        break
      case 4:
        out.push({
          type: "DirName",
          value: gn.children[0]
            ? formatDistinguishedName(decodeName(gn.children[0]))
            : "",
        })
        break
      case 6:
        out.push({ type: "URI", value: text() })
        break
      case 7:
        out.push({ type: "IP", value: formatIp(gn.content) })
        break
      default:
        out.push({ type: "Other", value: toHex(gn.content, ":") })
    }
  }
  return out
}

const KEY_USAGE_NAMES = [
  "Digital Signature",
  "Non Repudiation",
  "Key Encipherment",
  "Data Encipherment",
  "Key Agreement",
  "Certificate Sign",
  "CRL Sign",
  "Encipher Only",
  "Decipher Only",
]

export interface CertificateExtension {
  oid: string
  name: string
  critical: boolean
  values: string[]
}

function decodeExtensionValue(oid: string, inner: Asn1Node): string[] {
  switch (oid) {
    case "2.5.29.17":
    case "2.5.29.18":
      return decodeGeneralNames(inner).map((g) => `${g.type}: ${g.value}`)
    case "2.5.29.19": {
      const ca = inner.children.find((c) => isUniversal(c, TAG_BOOLEAN))
      const isCa = !!ca && ca.content[0] !== 0
      const pathLen = inner.children.find((c) => isUniversal(c, TAG_INTEGER))
      const out = [`CA: ${isCa ? "TRUE" : "FALSE"}`]
      if (pathLen) out.push(`Path length: ${pathLen.content[0] ?? 0}`)
      return out
    }
    case "2.5.29.15": {
      const bits = inner.content.subarray(1)
      const out: string[] = []
      KEY_USAGE_NAMES.forEach((name, idx) => {
        const byte = bits[idx >> 3] ?? 0
        if (byte & (0x80 >> (idx & 7))) out.push(name)
      })
      return out
    }
    case "2.5.29.37":
      return inner.children.map((c) => oidName(decodeOid(c.content)))
    case "2.5.29.14":
      return [toHex(inner.content, ":")]
    case "2.5.29.35": {
      const keyId = inner.children.find((c) => isContext(c, 0))
      return keyId ? [toHex(keyId.content, ":")] : []
    }
    case "1.3.6.1.5.5.7.1.1":
      return inner.children.map((ad) => {
        const method = oidName(decodeOid(ad.children[0].content))
        const loc = ad.children[1]
        return `${method}: ${loc ? new TextDecoder().decode(loc.content) : ""}`
      })
    case "2.5.29.31": {
      const urls: string[] = []
      const walk = (n: Asn1Node) => {
        if (isContext(n, 6) && !n.constructed) {
          urls.push(new TextDecoder().decode(n.content))
        }
        n.children.forEach(walk)
      }
      walk(inner)
      return urls
    }
    case "2.5.29.32":
      return inner.children.map((p) =>
        oidName(decodeOid(p.children[0].content))
      )
    default:
      return [`${inner.raw.length} bytes`]
  }
}

function decodeExtensions(seq: Asn1Node): CertificateExtension[] {
  return seq.children.map((ext) => {
    const oid = decodeOid(ext.children[0].content)
    const critical =
      isUniversal(ext.children[1], TAG_BOOLEAN) &&
      ext.children[1].content[0] !== 0
    const valueNode = ext.children[ext.children.length - 1]
    let values: string[]
    try {
      values = decodeExtensionValue(oid, parseDer(valueNode.content))
    } catch {
      values = [toHex(valueNode.content, ":")]
    }
    return { oid, name: oidName(oid), critical, values }
  })
}

export interface DecodedCertificate {
  kind: "certificate"
  version: number
  serialNumber: string
  signatureAlgorithm: string
  issuer: DistinguishedNameEntry[]
  subject: DistinguishedNameEntry[]
  notBefore: Date
  notAfter: Date
  publicKey: PublicKeyInfo
  extensions: CertificateExtension[]
  subjectAltNames: GeneralName[]
  selfSigned: boolean
  isCa: boolean
  der: Uint8Array
}

export interface DecodedCsr {
  kind: "csr"
  version: number
  subject: DistinguishedNameEntry[]
  signatureAlgorithm: string
  publicKey: PublicKeyInfo
  extensions: CertificateExtension[]
  subjectAltNames: GeneralName[]
  der: Uint8Array
}

export type DecodedPem = DecodedCertificate | DecodedCsr

function sansFrom(extensions: CertificateExtension[]): GeneralName[] {
  const san = extensions.find((e) => e.oid === "2.5.29.17")
  if (!san) return []
  return san.values.map((v) => {
    const idx = v.indexOf(": ")
    return {
      type: v.slice(0, idx) as GeneralName["type"],
      value: v.slice(idx + 2),
    }
  })
}

function decodeCertificate(root: Asn1Node): DecodedCertificate {
  const tbs = requireTag(root.children[0], TAG_SEQUENCE, "TBSCertificate")
  const sigAlg = requireTag(
    root.children[1],
    TAG_SEQUENCE,
    "signature algorithm"
  )
  let i = 0
  let version = 1
  if (isContext(tbs.children[0], 0)) {
    const v = tbs.children[0].children[0]
    version = (v?.content[0] ?? 0) + 1
    i++
  }
  const serial = requireTag(tbs.children[i++], TAG_INTEGER, "serial number")
  i++
  const issuer = decodeName(tbs.children[i++])
  const validity = requireTag(tbs.children[i++], TAG_SEQUENCE, "validity")
  const subject = decodeName(tbs.children[i++])
  const publicKey = decodePublicKey(tbs.children[i++])
  let extensions: CertificateExtension[] = []
  for (; i < tbs.children.length; i++) {
    const node = tbs.children[i]
    if (isContext(node, 3) && node.children[0]) {
      extensions = decodeExtensions(node.children[0])
    }
  }
  let serialBytes = serial.content
  while (serialBytes.length > 1 && serialBytes[0] === 0) {
    serialBytes = serialBytes.subarray(1)
  }
  const basic = extensions.find((e) => e.oid === "2.5.29.19")
  return {
    kind: "certificate",
    version,
    serialNumber: toHex(serialBytes, ":"),
    signatureAlgorithm: oidName(decodeOid(sigAlg.children[0].content)),
    issuer,
    subject,
    notBefore: decodeTime(validity.children[0]),
    notAfter: decodeTime(validity.children[1]),
    publicKey,
    extensions,
    subjectAltNames: sansFrom(extensions),
    selfSigned:
      formatDistinguishedName(issuer) === formatDistinguishedName(subject),
    isCa: !!basic?.values.includes("CA: TRUE"),
    der: root.raw,
  }
}

function decodeCsr(root: Asn1Node): DecodedCsr {
  const info = requireTag(
    root.children[0],
    TAG_SEQUENCE,
    "CertificationRequestInfo"
  )
  const sigAlg = requireTag(
    root.children[1],
    TAG_SEQUENCE,
    "signature algorithm"
  )
  const version = (info.children[0]?.content[0] ?? 0) + 1
  const subject = decodeName(info.children[1])
  const publicKey = decodePublicKey(info.children[2])
  let extensions: CertificateExtension[] = []
  const attrs = info.children[3]
  if (isContext(attrs, 0)) {
    for (const attr of attrs.children) {
      const oid = decodeOid(attr.children[0].content)
      if (oid === "1.2.840.113549.1.9.14") {
        const extSeq = attr.children[1]?.children[0]
        if (extSeq) extensions = decodeExtensions(extSeq)
      }
    }
  }
  return {
    kind: "csr",
    version,
    subject,
    signatureAlgorithm: oidName(decodeOid(sigAlg.children[0].content)),
    publicKey,
    extensions,
    subjectAltNames: sansFrom(extensions),
    der: root.raw,
  }
}

function looksLikeCertificate(root: Asn1Node): boolean {
  const first = root.children[0]
  if (!first) return false
  if (isContext(first.children[0], 0)) return true
  const second = first.children[1]
  return isUniversal(second?.children[0], TAG_OID)
}

export function decodeDerStructure(
  der: Uint8Array,
  label?: string
): DecodedPem {
  const root = parseDer(der)
  if (!isUniversal(root, TAG_SEQUENCE) || root.children.length < 3) {
    throw new Error("Not a certificate or certificate request")
  }
  if (label?.includes("REQUEST")) return decodeCsr(root)
  if (label?.includes("CERTIFICATE")) return decodeCertificate(root)
  return looksLikeCertificate(root) ? decodeCertificate(root) : decodeCsr(root)
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/=_-]/g, "")
  const normalized = clean.replace(/-/g, "+").replace(/_/g, "/")
  let binary: string
  try {
    binary = atob(normalized)
  } catch {
    throw new Error("Input is not valid Base64")
  }
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i)
  return out
}

export interface PemBlock {
  label: string
  der: Uint8Array
}

export function extractPemBlocks(input: string): PemBlock[] {
  const blocks: PemBlock[] = []
  const re = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g
  let m: RegExpExecArray | null
  while ((m = re.exec(input))) {
    blocks.push({ label: m[1], der: base64ToBytes(m[2]) })
  }
  if (blocks.length === 0 && input.trim()) {
    blocks.push({ label: "", der: base64ToBytes(input) })
  }
  return blocks
}

const SUPPORTED_LABELS = [
  "CERTIFICATE",
  "TRUSTED CERTIFICATE",
  "X509 CERTIFICATE",
  "CERTIFICATE REQUEST",
  "NEW CERTIFICATE REQUEST",
]

export function decodePemInput(input: string): DecodedPem[] {
  const blocks = extractPemBlocks(input)
  if (blocks.length === 0) throw new Error("No PEM data found")
  const usable = blocks.filter(
    (b) => !b.label || SUPPORTED_LABELS.includes(b.label)
  )
  if (usable.length === 0) {
    throw new Error(
      `Found ${blocks.map((b) => b.label).join(", ")}; paste a CERTIFICATE or CERTIFICATE REQUEST block`
    )
  }
  return usable.map((b) => decodeDerStructure(b.der, b.label))
}

export async function digestHex(
  algorithm: "SHA-1" | "SHA-256",
  bytes: Uint8Array
): Promise<string> {
  const copy = new Uint8Array(bytes)
  const hash = new Uint8Array(
    await globalThis.crypto.subtle.digest(algorithm, copy)
  )
  return toHex(hash, ":")
}

export async function spkiPin(spki: Uint8Array): Promise<string> {
  const copy = new Uint8Array(spki)
  const hash = new Uint8Array(
    await globalThis.crypto.subtle.digest("SHA-256", copy)
  )
  return btoa(String.fromCharCode(...hash))
}

export interface ValidityStatus {
  state: "valid" | "expired" | "not-yet-valid"
  days: number
}

export function getValidityStatus(
  cert: Pick<DecodedCertificate, "notBefore" | "notAfter">,
  now = new Date()
): ValidityStatus {
  const dayMs = 86400000
  if (now < cert.notBefore) {
    return {
      state: "not-yet-valid",
      days: Math.ceil((cert.notBefore.getTime() - now.getTime()) / dayMs),
    }
  }
  if (now > cert.notAfter) {
    return {
      state: "expired",
      days: Math.floor((now.getTime() - cert.notAfter.getTime()) / dayMs),
    }
  }
  return {
    state: "valid",
    days: Math.floor((cert.notAfter.getTime() - now.getTime()) / dayMs),
  }
}

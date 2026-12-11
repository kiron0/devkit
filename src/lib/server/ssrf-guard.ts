import { lookup } from "node:dns/promises"
import { isIP } from "node:net"

/**
 * SSRF protection helpers for server-side fetches of user-supplied URLs.
 *
 * - Only http/https on default/common web ports
 * - No embedded credentials
 * - Hostname must not be a local/internal name
 * - Every resolved IP address must be publicly routable
 */

export class UnsafeUrlError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "UnsafeUrlError"
  }
}

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"])
const ALLOWED_PORTS = new Set(["", "80", "443", "8080", "8443"])
const BLOCKED_HOST_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".intranet",
  ".lan",
  ".home",
  ".corp",
  ".private",
]
const BLOCKED_HOSTS = new Set([
  "localhost",
  "metadata",
  "metadata.google.internal",
  "instance-data",
])

export const MAX_URL_LENGTH = 2048

function ipv4ToInt(ip: string): number {
  return (
    ip
      .split(".")
      .reduce((acc, octet) => (acc << 8) + Number.parseInt(octet, 10), 0) >>> 0
  )
}

const PRIVATE_V4_CIDRS: Array<[string, number]> = [
  ["0.0.0.0", 8], // "this" network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local / cloud metadata
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // TEST-NET-1
  ["192.88.99.0", 24], // 6to4 relay anycast
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // TEST-NET-2
  ["203.0.113.0", 24], // TEST-NET-3
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved + broadcast
]

const PRIVATE_V4_RANGES = PRIVATE_V4_CIDRS.map(([base, bits]) => {
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0
  return { network: (ipv4ToInt(base) & mask) >>> 0, mask }
})

function isPrivateIPv4(ip: string): boolean {
  const value = ipv4ToInt(ip)
  return PRIVATE_V4_RANGES.some(
    ({ network, mask }) => (value & mask) >>> 0 === network
  )
}

/** Expand an IPv6 address into 8 numeric hextets. Returns null if invalid. */
function expandIPv6(input: string): number[] | null {
  let ip = input.toLowerCase()
  const zoneIndex = ip.indexOf("%")
  if (zoneIndex !== -1) ip = ip.slice(0, zoneIndex)

  // Handle embedded IPv4 suffix (e.g. ::ffff:127.0.0.1)
  const lastColon = ip.lastIndexOf(":")
  const tail = ip.slice(lastColon + 1)
  if (tail.includes(".")) {
    if (isIP(tail) !== 4) return null
    const v4 = ipv4ToInt(tail)
    ip = `${ip.slice(0, lastColon + 1)}${(v4 >>> 16).toString(16)}:${(
      v4 & 0xffff
    ).toString(16)}`
  }

  const parts = ip.split("::")
  if (parts.length > 2) return null
  const head = parts[0] ? parts[0].split(":") : []
  const rest = parts.length === 2 && parts[1] ? parts[1].split(":") : []
  const missing = 8 - head.length - rest.length
  if (parts.length === 1 && missing !== 0) return null
  if (missing < 0) return null

  const hextets = [...head, ...Array(missing).fill("0"), ...rest].map((h) =>
    Number.parseInt(h, 16)
  )
  if (hextets.length !== 8 || hextets.some((h) => Number.isNaN(h))) return null
  return hextets
}

function isPrivateIPv6(ip: string): boolean {
  const h = expandIPv6(ip)
  if (!h) return true // unparsable => treat as unsafe

  const allZeroPrefix = (n: number) => h.slice(0, n).every((x) => x === 0)

  // :: (unspecified) and ::1 (loopback)
  if (allZeroPrefix(7) && (h[7] === 0 || h[7] === 1)) return true

  const embeddedV4 = (hi: number, lo: number) =>
    `${hi >> 8}.${hi & 0xff}.${lo >> 8}.${lo & 0xff}`

  // IPv4-mapped ::ffff:a.b.c.d and IPv4-compatible ::a.b.c.d
  if (allZeroPrefix(5) && (h[5] === 0xffff || h[5] === 0)) {
    return isPrivateIPv4(embeddedV4(h[6], h[7]))
  }
  // NAT64 64:ff9b::/96
  if (h[0] === 0x64 && h[1] === 0xff9b && h.slice(2, 6).every((x) => x === 0)) {
    return isPrivateIPv4(embeddedV4(h[6], h[7]))
  }
  // 6to4 2002::/16 embeds an IPv4 address in hextets 1-2
  if (h[0] === 0x2002) {
    return isPrivateIPv4(embeddedV4(h[1], h[2]))
  }

  if ((h[0] & 0xfe00) === 0xfc00) return true // fc00::/7 unique local
  if ((h[0] & 0xffc0) === 0xfe80) return true // fe80::/10 link-local
  if ((h[0] & 0xffc0) === 0xfec0) return true // fec0::/10 site-local (deprecated)
  if ((h[0] & 0xff00) === 0xff00) return true // ff00::/8 multicast
  if (h[0] === 0x2001 && h[1] === 0x0db8) return true // documentation
  if (h[0] === 0x0100 && h.slice(1, 4).every((x) => x === 0)) return true // discard-only

  return false
}

export function isPublicIp(ip: string): boolean {
  const version = isIP(ip)
  if (version === 4) return !isPrivateIPv4(ip)
  if (version === 6) return !isPrivateIPv6(ip)
  return false
}

/**
 * Parse and validate a user-supplied URL, resolving its hostname and
 * ensuring every resolved address is public. Throws UnsafeUrlError.
 */
export async function assertPublicHttpUrl(raw: string): Promise<URL> {
  if (raw.length > MAX_URL_LENGTH) {
    throw new UnsafeUrlError("URL is too long")
  }

  let url: URL
  try {
    url = new URL(raw)
  } catch (err) {
    throw new UnsafeUrlError(
      `Invalid URL format: ${err instanceof Error ? err.message : "Invalid URL"}`
    )
  }

  if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
    throw new UnsafeUrlError("Only http and https URLs are supported")
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError("URLs with embedded credentials are not allowed")
  }
  if (!ALLOWED_PORTS.has(url.port)) {
    throw new UnsafeUrlError("Only standard web ports are allowed")
  }

  // Strip IPv6 brackets and a trailing root dot.
  const hostname = url.hostname
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase()

  if (!hostname) throw new UnsafeUrlError("Invalid URL")
  if (
    BLOCKED_HOSTS.has(hostname) ||
    BLOCKED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  ) {
    throw new UnsafeUrlError("This host is not allowed")
  }

  if (isIP(hostname)) {
    if (!isPublicIp(hostname)) {
      throw new UnsafeUrlError(
        "Private or reserved IP addresses are not allowed"
      )
    }
    return url
  }

  // Single-label hostnames (e.g. "intranet") are never public websites.
  if (!hostname.includes(".")) {
    throw new UnsafeUrlError("This host is not allowed")
  }

  let addresses: Array<{ address: string }>
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true })
  } catch {
    throw new UnsafeUrlError("Unable to resolve host")
  }

  if (
    addresses.length === 0 ||
    addresses.some(({ address }) => !isPublicIp(address))
  ) {
    throw new UnsafeUrlError(
      "This host resolves to a private or reserved address"
    )
  }

  return url
}

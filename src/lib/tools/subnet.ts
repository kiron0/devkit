export interface IpNetwork {
  version: 4 | 6
  bits: 32 | 128
  prefix: number
  address: bigint
  network: bigint
}

export interface NetworkSummary {
  cidr: string
  version: 4 | 6
  network: string
  last: string
  broadcast: string | null
  netmask: string | null
  wildcard: string | null
  firstHost: string
  lastHost: string
  totalAddresses: bigint
  usableHosts: bigint
  scope: string
}

const ZERO = BigInt(0)
const ONE = BigInt(1)
const TWO = BigInt(2)

function parseIpv4(input: string): bigint | null {
  const parts = input.split(".")
  if (parts.length !== 4) return null
  let value = ZERO
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part) || Number(part) > 255) return null
    value = value * BigInt(256) + BigInt(part)
  }
  return value
}

function parseIpv6(input: string): bigint | null {
  let text = input.toLowerCase()
  const tail = text.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/)
  if (tail) {
    const v4 = parseIpv4(tail[2])
    if (v4 === null) return null
    text = `${tail[1]}${(v4 >> BigInt(16)).toString(16)}:${(v4 & BigInt(0xffff)).toString(16)}`
  }
  const halves = text.split("::")
  if (halves.length > 2) return null
  const left = halves[0] ? halves[0].split(":") : []
  const right = halves[1] ? halves[1].split(":") : []
  const missing = 8 - left.length - right.length
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null
  const groups = [...left, ...Array<string>(missing).fill("0"), ...right]
  let value = ZERO
  for (const group of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(group)) return null
    value = value * BigInt(65536) + BigInt(`0x${group}`)
  }
  return value
}

export function formatIp(value: bigint, version: 4 | 6): string {
  if (version === 4) {
    return [24, 16, 8, 0]
      .map((shift) => ((value >> BigInt(shift)) & BigInt(255)).toString())
      .join(".")
  }
  const groups = Array.from({ length: 8 }, (_, i) =>
    ((value >> BigInt((7 - i) * 16)) & BigInt(0xffff)).toString(16)
  )
  let best = { start: -1, length: 1 }
  for (let i = 0; i < 8; i++) {
    let length = 0
    while (i + length < 8 && groups[i + length] === "0") length++
    if (length > best.length) best = { start: i, length }
    i += length
  }
  if (best.start === -1) return groups.join(":")
  return `${groups.slice(0, best.start).join(":")}::${groups.slice(best.start + best.length).join(":")}`
}

function blockSize(network: Pick<IpNetwork, "bits" | "prefix">): bigint {
  return TWO ** BigInt(network.bits - network.prefix)
}

function maskToPrefix(mask: string): number | null {
  const value = parseIpv4(mask)
  if (value === null) return null
  const binary = value.toString(2).padStart(32, "0")
  return /^1*0*$/.test(binary) ? binary.replace(/0/g, "").length : null
}

export function parseNetwork(input: string): IpNetwork {
  const [ip, suffix, extra] = input.trim().split(/\s*\/\s*|\s+/)
  const v4 = parseIpv4(ip ?? "")
  const v6 = v4 === null ? parseIpv6(ip ?? "") : null
  const address = v4 ?? v6
  if (address === null || extra !== undefined) {
    throw new Error(`"${input.trim()}" is not an IPv4 or IPv6 network`)
  }
  const version = v4 === null ? 6 : 4
  const bits = version === 4 ? 32 : 128
  const prefix =
    suffix === undefined
      ? bits
      : /^\d{1,3}$/.test(suffix)
        ? Number(suffix)
        : version === 4
          ? maskToPrefix(suffix)
          : null
  if (prefix === null || prefix > bits) {
    throw new Error(`"/${suffix}" is not a valid prefix for IPv${version}`)
  }
  const size = TWO ** BigInt(bits - prefix)
  return { version, bits, prefix, address, network: (address / size) * size }
}

export function formatNetwork(network: IpNetwork): string {
  return `${formatIp(network.network, network.version)}/${network.prefix}`
}

const SCOPES: Array<[string, string]> = [
  ["10.0.0.0/8", "Private (RFC 1918)"],
  ["172.16.0.0/12", "Private (RFC 1918)"],
  ["192.168.0.0/16", "Private (RFC 1918)"],
  ["100.64.0.0/10", "Carrier-grade NAT (RFC 6598)"],
  ["127.0.0.0/8", "Loopback"],
  ["169.254.0.0/16", "Link-local"],
  ["192.0.2.0/24", "Documentation (TEST-NET-1)"],
  ["198.51.100.0/24", "Documentation (TEST-NET-2)"],
  ["203.0.113.0/24", "Documentation (TEST-NET-3)"],
  ["198.18.0.0/15", "Benchmarking (RFC 2544)"],
  ["224.0.0.0/4", "Multicast"],
  ["240.0.0.0/4", "Reserved"],
  ["::1/128", "Loopback"],
  ["::ffff:0:0/96", "IPv4-mapped"],
  ["64:ff9b::/96", "NAT64 (RFC 6052)"],
  ["2001:db8::/32", "Documentation (RFC 3849)"],
  ["fc00::/7", "Unique local"],
  ["fe80::/10", "Link-local"],
  ["ff00::/8", "Multicast"],
  ["2000::/3", "Global unicast"],
]

let parsedScopes: Array<[IpNetwork, string]> | null = null

export function describeScope(network: IpNetwork): string {
  parsedScopes ??= SCOPES.map(([cidr, label]) => [parseNetwork(cidr), label])
  const match = parsedScopes.find(([scope]) => containsNetwork(scope, network))
  return match?.[1] ?? (network.version === 4 ? "Public" : "Reserved")
}

export function lastAddress(network: IpNetwork): bigint {
  return network.network + blockSize(network) - ONE
}

export function summarizeNetwork(network: IpNetwork): NetworkSummary {
  const total = blockSize(network)
  const last = lastAddress(network)
  const isV4 = network.version === 4
  const reservesEnds = isV4 && network.prefix < 31
  const show = (value: bigint) => formatIp(value, network.version)
  const mask = isV4 ? (TWO ** BigInt(32) - ONE) ^ (total - ONE) : null
  return {
    cidr: formatNetwork(network),
    version: network.version,
    network: show(network.network),
    last: show(last),
    broadcast: reservesEnds ? show(last) : null,
    netmask: mask === null ? null : show(mask),
    wildcard: isV4 ? show(total - ONE) : null,
    firstHost: show(network.network + (reservesEnds ? ONE : ZERO)),
    lastHost: show(last - (reservesEnds ? ONE : ZERO)),
    totalAddresses: total,
    usableHosts: reservesEnds ? total - TWO : total,
    scope: describeScope(network),
  }
}

export function splitNetwork(
  network: IpNetwork,
  prefix: number,
  limit = 256
): { subnets: IpNetwork[]; total: bigint } {
  if (prefix < network.prefix || prefix > network.bits) {
    throw new Error(
      `Choose a prefix between /${network.prefix} and /${network.bits}`
    )
  }
  const total = TWO ** BigInt(prefix - network.prefix)
  const size = TWO ** BigInt(network.bits - prefix)
  const count = total > BigInt(limit) ? limit : Number(total)
  return {
    total,
    subnets: Array.from({ length: count }, (_, i) => {
      const start = network.network + size * BigInt(i)
      return { ...network, prefix, address: start, network: start }
    }),
  }
}

export interface SubnetRequest {
  name: string
  hosts: number
}

export interface SubnetAllocation extends SubnetRequest {
  subnet: IpNetwork
}

export function parseSubnetRequests(text: string): SubnetRequest[] {
  return text
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const m = line.match(/^(?:(.*?)[\s,:=]+)?(\d+)$/)
      if (!m || Number(m[2]) < 1) {
        throw new Error(`Line ${i + 1}: write a name and a host count`)
      }
      return { name: m[1]?.trim() || `Subnet ${i + 1}`, hosts: Number(m[2]) }
    })
}

export function allocateSubnets(
  network: IpNetwork,
  requests: SubnetRequest[]
): { allocations: SubnetAllocation[]; free: bigint } {
  const end = network.network + blockSize(network)
  let cursor = network.network
  const allocations = [...requests]
    .sort((a, b) => b.hosts - a.hosts)
    .map((request) => {
      const needed =
        request.hosts + (network.version === 4 && request.hosts > 2 ? 2 : 0)
      const hostBits = Math.ceil(Math.log2(Math.max(1, needed)))
      const prefix = network.bits - hostBits
      const size = TWO ** BigInt(hostBits)
      if (prefix < network.prefix || cursor + size > end) {
        throw new Error(
          `${request.name} (${request.hosts} hosts) does not fit in ${formatNetwork(network)}`
        )
      }
      const subnet = { ...network, prefix, address: cursor, network: cursor }
      cursor += size
      return { ...request, subnet }
    })
  return { allocations, free: end - cursor }
}

export function containsNetwork(outer: IpNetwork, inner: IpNetwork): boolean {
  return (
    outer.version === inner.version &&
    outer.prefix <= inner.prefix &&
    inner.network >= outer.network &&
    inner.network <= lastAddress(outer)
  )
}

export function findOverlaps(
  networks: IpNetwork[]
): Array<{ outer: IpNetwork; inner: IpNetwork }> {
  return networks.flatMap((a, i) =>
    networks.slice(i + 1).flatMap((b) => {
      if (containsNetwork(a, b)) return [{ outer: a, inner: b }]
      return containsNetwork(b, a) ? [{ outer: b, inner: a }] : []
    })
  )
}

export function aggregateNetworks(networks: IpNetwork[]): IpNetwork[] {
  const sorted = [...networks].sort((a, b) =>
    a.version !== b.version
      ? a.version - b.version
      : a.network !== b.network
        ? a.network < b.network
          ? -1
          : 1
        : a.prefix - b.prefix
  )
  const out: IpNetwork[] = []
  for (const network of sorted) {
    let current = { ...network, address: network.network }
    if (out.length && containsNetwork(out[out.length - 1], current)) continue
    for (;;) {
      const prev = out[out.length - 1]
      const joinable =
        prev?.version === current.version &&
        prev.prefix === current.prefix &&
        prev.network + blockSize(prev) === current.network &&
        prev.network % (blockSize(prev) * TWO) === ZERO
      if (!joinable) break
      out.pop()
      current = { ...prev, prefix: prev.prefix - 1 }
    }
    out.push(current)
  }
  return out
}

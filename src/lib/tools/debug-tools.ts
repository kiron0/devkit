export interface DeviceSnapshot {
  viewportWidth: number
  viewportHeight: number
  screenWidth: number
  screenHeight: number
  devicePixelRatio: number
  colorDepth: number
  platform: string
  language: string
  languages: string[]
  timezone: string
  hardwareConcurrency: number | null
  deviceMemoryGb: number | null
  maxTouchPoints: number
  cookiesEnabled: boolean
  online: boolean
  prefersDark: boolean
  reducedMotion: boolean
  webglSupported: boolean
  userAgent: string
}

export const SERVER_DEVICE_SNAPSHOT: DeviceSnapshot = {
  viewportWidth: 0,
  viewportHeight: 0,
  screenWidth: 0,
  screenHeight: 0,
  devicePixelRatio: 1,
  colorDepth: 24,
  platform: "Server / SSR",
  language: "en-US",
  languages: ["en-US"],
  timezone: "UTC",
  hardwareConcurrency: null,
  deviceMemoryGb: null,
  maxTouchPoints: 0,
  cookiesEnabled: false,
  online: false,
  prefersDark: false,
  reducedMotion: false,
  webglSupported: false,
  userAgent: "",
}

export function collectDeviceSnapshot(): DeviceSnapshot {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return SERVER_DEVICE_SNAPSHOT
  }

  const mm = typeof window.matchMedia === "function" ? window.matchMedia : null
  const navExtra = navigator as Navigator & { deviceMemory?: number }

  let webglSupported = false
  try {
    const c = document.createElement("canvas")
    webglSupported = !!(
      c.getContext("webgl2") ||
      c.getContext("webgl") ||
      c.getContext("experimental-webgl")
    )
  } catch {
    webglSupported = false
  }

  return {
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    screenWidth: window.screen?.width ?? 0,
    screenHeight: window.screen?.height ?? 0,
    devicePixelRatio: window.devicePixelRatio || 1,
    colorDepth: window.screen?.colorDepth ?? 24,
    platform: navigator.platform || "Unknown",
    language: navigator.language || "en-US",
    languages: navigator.languages?.length
      ? Array.from(navigator.languages)
      : [navigator.language || "en-US"],
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    hardwareConcurrency: navigator.hardwareConcurrency ?? null,
    deviceMemoryGb: navExtra.deviceMemory ?? null,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    cookiesEnabled: Boolean(navigator.cookieEnabled),
    online: Boolean(navigator.onLine),
    prefersDark: mm ? mm("(prefers-color-scheme: dark)").matches : false,
    reducedMotion: mm ? mm("(prefers-reduced-motion: reduce)").matches : false,
    webglSupported,
    userAgent: navigator.userAgent || "",
  }
}

export interface IpAnalysisResult {
  valid: boolean
  version: 4 | 6 | null
  address: string
  prefix?: number
  scope: string
  expandedOrCanonical: string
  binary?: string
  hex?: string
  decimal?: string
  ptrRecord?: string
  subnet?: {
    network: string
    broadcast: string
    netmask: string
    firstHost: string
    lastHost: string
    totalAddresses: number
    usableHosts: number
  }
  error?: string
}

function intToIpv4(n: number): string {
  return [
    (n >>> 24) & 0xff,
    (n >>> 16) & 0xff,
    (n >>> 8) & 0xff,
    n & 0xff,
  ].join(".")
}

function parseIpv4(ip: string): number | null {
  const parts = ip.split(".")
  if (parts.length !== 4) return null
  let acc = 0
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const val = Number(part)
    if (val < 0 || val > 255) return null
    if (part.length > 1 && part.startsWith("0")) return null
    acc = ((acc << 8) | val) >>> 0
  }
  return acc >>> 0
}

function classifyIpv4Scope(n: number): string {
  const a = (n >>> 24) & 0xff
  const b = (n >>> 16) & 0xff
  if (a === 10) return "Private (RFC 1918 · 10.0.0.0/8)"
  if (a === 172 && b >= 16 && b <= 31)
    return "Private (RFC 1918 · 172.16.0.0/12)"
  if (a === 192 && b === 168) return "Private (RFC 1918 · 192.168.0.0/16)"
  if (a === 127) return "Loopback (127.0.0.0/8)"
  if (a === 169 && b === 254) return "Link-Local (169.254.0.0/16)"
  if (a === 100 && b >= 64 && b <= 127)
    return "CGNAT (RFC 6598 · 100.64.0.0/10)"
  if (a >= 224 && a <= 239) return "Multicast (224.0.0.0/4)"
  if (n === 0) return "Unspecified (0.0.0.0)"
  return "Public Global Unicast"
}

function expandIpv6(ip: string): string | null {
  const clean = ip.trim().toLowerCase().split("%")[0]
  if (!clean.includes(":")) return null
  const halves = clean.split("::")
  if (halves.length > 2) return null

  const parseGroups = (seg: string): string[] | null => {
    if (!seg) return []
    const items = seg.split(":")
    for (const g of items) {
      if (!/^[0-9a-f]{1,4}$/.test(g)) return null
    }
    return items.map((g) => g.padStart(4, "0"))
  }

  let groups: string[]
  if (halves.length === 2) {
    const left = parseGroups(halves[0])
    const right = parseGroups(halves[1])
    if (!left || !right) return null
    const missing = 8 - (left.length + right.length)
    if (missing < 1) return null
    groups = [...left, ...Array(missing).fill("0000"), ...right]
  } else {
    const full = parseGroups(clean)
    if (!full || full.length !== 8) return null
    groups = full
  }
  return groups.join(":")
}

export function analyzeIpAddress(raw: string): IpAnalysisResult {
  const trimmed = raw.trim()
  if (!trimmed) {
    return {
      valid: false,
      version: null,
      address: "",
      scope: "",
      expandedOrCanonical: "",
      error:
        "Enter an IPv4 address, CIDR (e.g. 192.168.1.10/24), or IPv6 address",
    }
  }

  const slashIdx = trimmed.indexOf("/")
  const addrPart = (
    slashIdx === -1 ? trimmed : trimmed.slice(0, slashIdx)
  ).trim()
  const prefixRaw =
    slashIdx === -1 ? undefined : trimmed.slice(slashIdx + 1).trim()

  const ipv4Int = parseIpv4(addrPart)
  if (ipv4Int !== null) {
    let prefix = 24
    if (prefixRaw !== undefined) {
      if (!/^\d{1,2}$/.test(prefixRaw) || Number(prefixRaw) > 32) {
        return {
          valid: false,
          version: 4,
          address: addrPart,
          scope: "",
          expandedOrCanonical: "",
          error: `Invalid IPv4 CIDR prefix '/${prefixRaw}' (expected 0-32)`,
        }
      }
      prefix = Number(prefixRaw)
    }

    const octets = [
      (ipv4Int >>> 24) & 0xff,
      (ipv4Int >>> 16) & 0xff,
      (ipv4Int >>> 8) & 0xff,
      ipv4Int & 0xff,
    ]
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
    const network = (ipv4Int & mask) >>> 0
    const broadcast = (network | (~mask >>> 0)) >>> 0
    const totalAddresses = Math.pow(2, 32 - prefix)
    const usableHosts =
      prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, totalAddresses - 2)
    const firstHost = prefix >= 31 ? network : (network + 1) >>> 0
    const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0

    return {
      valid: true,
      version: 4,
      address: addrPart,
      prefix,
      scope: classifyIpv4Scope(ipv4Int),
      expandedOrCanonical: `${addrPart}/${prefix}`,
      binary: octets.map((o) => o.toString(2).padStart(8, "0")).join("."),
      hex: "0x" + ipv4Int.toString(16).toUpperCase().padStart(8, "0"),
      decimal: String(ipv4Int),
      ptrRecord: `${[...octets].reverse().join(".")}.in-addr.arpa`,
      subnet: {
        network: intToIpv4(network),
        broadcast: intToIpv4(broadcast),
        netmask: intToIpv4(mask),
        firstHost: intToIpv4(firstHost),
        lastHost: intToIpv4(lastHost),
        totalAddresses,
        usableHosts,
      },
    }
  }

  const expanded = expandIpv6(addrPart)
  if (expanded) {
    let prefix = 64
    if (prefixRaw !== undefined) {
      if (!/^\d{1,3}$/.test(prefixRaw) || Number(prefixRaw) > 128) {
        return {
          valid: false,
          version: 6,
          address: addrPart,
          scope: "",
          expandedOrCanonical: "",
          error: `Invalid IPv6 prefix '/${prefixRaw}' (expected 0-128)`,
        }
      }
      prefix = Number(prefixRaw)
    }

    const noColons = expanded.replace(/:/g, "")
    const val = BigInt(`0x${noColons}`)
    const scope =
      expanded === "0000:0000:0000:0000:0000:0000:0000:0001"
        ? "Loopback (::1)"
        : expanded.startsWith("fe80:")
          ? "Link-Local Unicast (fe80::/10)"
          : expanded.startsWith("fc") || expanded.startsWith("fd")
            ? "Unique Local ULA (fc00::/7)"
            : expanded.startsWith("ff")
              ? "Multicast (ff00::/8)"
              : "Global Unicast (2000::/3)"

    return {
      valid: true,
      version: 6,
      address: addrPart,
      prefix,
      scope,
      expandedOrCanonical: expanded,
      decimal: val.toString(10),
      hex: `0x${noColons.toUpperCase()}`,
      ptrRecord: `${noColons.split("").reverse().join(".")}.ip6.arpa`,
    }
  }

  return {
    valid: false,
    version: null,
    address: trimmed,
    scope: "",
    expandedOrCanonical: "",
    error: "Invalid IPv4 or IPv6 address",
  }
}

export interface ParsedUserAgent {
  raw: string
  browserName: string
  browserVersion: string
  engine: string
  osName: string
  osVersion: string
  deviceType: "Desktop" | "Mobile" | "Tablet" | "Bot / Crawler" | "HTTP Client"
  cpuArch: string
  isBot: boolean
}

export function parseUserAgent(rawUa: string): ParsedUserAgent {
  const ua = rawUa.trim()
  if (!ua) {
    return {
      raw: "",
      browserName: "Unknown",
      browserVersion: "-",
      engine: "Unknown",
      osName: "Unknown",
      osVersion: "-",
      deviceType: "Desktop",
      cpuArch: "Unknown",
      isBot: false,
    }
  }

  const isBot =
    /bot\b|bot\/|crawler|spider|slurp|yandex(?!search|browser)|lighthouse|headless|facebookexternalhit|preview/i.test(
      ua
    )

  let browserName = "Unknown"
  let browserVersion = "-"
  const matchFirst = (re: RegExp) => ua.match(re)?.[1] ?? "-"

  const client = ua.match(
    /^(curl|Wget|PostmanRuntime|insomnia|HTTPie|python-requests|Python-urllib|aiohttp|axios|node-fetch|undici|okhttp|Go-http-client|Java|Apache-HttpClient|libwww-perl|Ruby|GuzzleHttp|Dart)\/?([\d.]+)?/i
  )
  const bot = ua.match(
    /([\w-]*(?:bot|crawler|spider|slurp|externalhit|lighthouse)[\w-]*)(?:\/([\d.]+))?/i
  )

  if (client) {
    browserName = client[1]
    browserVersion = client[2] ?? "-"
  } else if (isBot && bot) {
    browserName = bot[1]
    browserVersion = bot[2] ?? "-"
  } else if (/EdgiOS\/([\d.]+)/i.test(ua)) {
    browserName = "Edge for iOS"
    browserVersion = matchFirst(/EdgiOS\/([\d.]+)/i)
  } else if (/EdgA?\/([\d.]+)/i.test(ua)) {
    browserName = "Microsoft Edge"
    browserVersion = matchFirst(/EdgA?\/([\d.]+)/i)
  } else if (/OPR\/([\d.]+)/i.test(ua)) {
    browserName = "Opera"
    browserVersion = matchFirst(/OPR\/([\d.]+)/i)
  } else if (/SamsungBrowser\/([\d.]+)/i.test(ua)) {
    browserName = "Samsung Internet"
    browserVersion = matchFirst(/SamsungBrowser\/([\d.]+)/i)
  } else if (/Firefox\/([\d.]+)/i.test(ua)) {
    browserName = "Mozilla Firefox"
    browserVersion = matchFirst(/Firefox\/([\d.]+)/i)
  } else if (/FxiOS\/([\d.]+)/i.test(ua)) {
    browserName = "Firefox for iOS"
    browserVersion = matchFirst(/FxiOS\/([\d.]+)/i)
  } else if (/CriOS\/([\d.]+)/i.test(ua)) {
    browserName = "Chrome for iOS"
    browserVersion = matchFirst(/CriOS\/([\d.]+)/i)
  } else if (/Chrome\/([\d.]+)/i.test(ua)) {
    browserName = "Google Chrome"
    browserVersion = matchFirst(/Chrome\/([\d.]+)/i)
  } else if (/Version\/([\d.]+).*Safari\//i.test(ua)) {
    browserName = "Apple Safari"
    browserVersion = matchFirst(/Version\/([\d.]+)/i)
  }

  const engine = client
    ? "HTTP client"
    : /Gecko\/\d+/.test(ua) && /Firefox/i.test(ua)
      ? "Gecko"
      : /AppleWebKit\/([\d.]+)/i.test(ua)
        ? /Chrome\//i.test(ua)
          ? "Blink"
          : "WebKit"
        : isBot
          ? "Crawler Engine"
          : "Unknown"

  let osName = "Unknown"
  let osVersion = "-"
  if (/iPhone|iPod/i.test(ua)) {
    osName = "iOS"
    osVersion = matchFirst(/OS ([\d_]+)/i).replace(/_/g, ".")
  } else if (/iPad/i.test(ua)) {
    osName = "iPadOS"
    osVersion = matchFirst(/OS ([\d_]+)/i).replace(/_/g, ".")
  } else if (/Android ([\d.]+)/i.test(ua)) {
    osName = "Android"
    osVersion = matchFirst(/Android ([\d.]+)/i)
  } else if (/Mac OS X ([\d_]+)/i.test(ua)) {
    osName = "macOS"
    osVersion = matchFirst(/Mac OS X ([\d_]+)/i).replace(/_/g, ".")
  } else if (/Windows NT ([\d.]+)/i.test(ua)) {
    osName = "Windows"
    const nt = matchFirst(/Windows NT ([\d.]+)/i)
    osVersion = nt === "10.0" ? "10 / 11" : nt
  } else if (/CrOS/i.test(ua)) {
    osName = "ChromeOS"
  } else if (/Linux/i.test(ua)) {
    osName = "Linux"
  }

  let deviceType: ParsedUserAgent["deviceType"] = client
    ? "HTTP Client"
    : "Desktop"
  if (isBot) deviceType = "Bot / Crawler"
  else if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) deviceType = "Tablet"
  else if (/Mobile|iPhone|Android.*Mobile|Windows Phone/i.test(ua))
    deviceType = "Mobile"

  const cpuArch = /arm64|aarch64/i.test(ua)
    ? "ARM64"
    : /x86_64|Win64|WOW64|amd64/i.test(ua)
      ? "x86_64"
      : /i686|x86/i.test(ua)
        ? "x86"
        : "Unspecified"

  return {
    raw: ua,
    browserName,
    browserVersion,
    engine,
    osName,
    osVersion,
    deviceType,
    cpuArch,
    isBot,
  }
}

export interface RobotsGroup {
  userAgents: string[]
  allow: string[]
  disallow: string[]
  crawlDelay?: number | null
}

export interface RobotsConfig {
  groups: RobotsGroup[]
  sitemaps: string[]
}

export const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "PerplexityBot",
  "Perplexity-User",
  "Bytespider",
  "Amazonbot",
  "meta-externalagent",
  "cohere-ai",
  "Diffbot",
  "Timpibot",
]

function cleanList(values: string[]): string[] {
  return values.map((v) => v.trim()).filter(Boolean)
}

export function buildRobotsTxt(config: RobotsConfig): string {
  const blocks: string[] = []
  for (const group of config.groups) {
    const agents = cleanList(group.userAgents)
    if (agents.length === 0) continue
    const lines = agents.map((ua) => `User-agent: ${ua}`)
    const allow = cleanList(group.allow)
    const disallow = cleanList(group.disallow)
    for (const path of allow) lines.push(`Allow: ${path}`)
    for (const path of disallow) lines.push(`Disallow: ${path}`)
    if (allow.length === 0 && disallow.length === 0) lines.push("Disallow:")
    if (group.crawlDelay && group.crawlDelay > 0) {
      lines.push(`Crawl-delay: ${group.crawlDelay}`)
    }
    blocks.push(lines.join("\n"))
  }
  const sitemaps = cleanList(config.sitemaps).map((s) => `Sitemap: ${s}`)
  if (sitemaps.length) blocks.push(sitemaps.join("\n"))
  return blocks.join("\n\n") + "\n"
}

export interface ParsedRobotsRule {
  type: "allow" | "disallow"
  pattern: string
}

export interface ParsedRobotsGroup {
  userAgents: string[]
  rules: ParsedRobotsRule[]
  crawlDelay: number | null
}

export interface ParsedRobots {
  groups: ParsedRobotsGroup[]
  sitemaps: string[]
  warnings: string[]
}

export function parseRobotsTxt(text: string): ParsedRobots {
  const groups: ParsedRobotsGroup[] = []
  const sitemaps: string[] = []
  const warnings: string[] = []
  let current: ParsedRobotsGroup | null = null
  let lastWasAgent = false
  text.split(/\r?\n/).forEach((raw, idx) => {
    const line = raw.replace(/#.*$/, "").trim()
    if (!line) return
    const colon = line.indexOf(":")
    if (colon === -1) {
      warnings.push(`Line ${idx + 1}: missing ':'`)
      return
    }
    const field = line.slice(0, colon).trim().toLowerCase()
    const value = line.slice(colon + 1).trim()
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { userAgents: [], rules: [], crawlDelay: null }
        groups.push(current)
      }
      current.userAgents.push(value)
      lastWasAgent = true
      return
    }
    lastWasAgent = false
    if (field === "sitemap") {
      sitemaps.push(value)
      return
    }
    if (field === "allow" || field === "disallow") {
      if (!current) {
        warnings.push(`Line ${idx + 1}: rule before any User-agent`)
        return
      }
      if (value) current.rules.push({ type: field, pattern: value })
      return
    }
    if (field === "crawl-delay") {
      if (current) current.crawlDelay = Number(value) || null
      return
    }
    if (field !== "host" && field !== "clean-param") {
      warnings.push(`Line ${idx + 1}: unknown field '${field}'`)
    }
  })
  return { groups, sitemaps, warnings }
}

function patternToRegex(pattern: string): RegExp {
  const anchored = pattern.endsWith("$")
  const body = anchored ? pattern.slice(0, -1) : pattern
  const escaped = body
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*")
  return new RegExp(`^${escaped}${anchored ? "$" : ""}`)
}

export interface RobotsDecision {
  allowed: boolean
  matchedAgent: string | null
  rule: ParsedRobotsRule | null
}

export function checkRobotsAccess(
  robots: ParsedRobots,
  userAgent: string,
  urlOrPath: string
): RobotsDecision {
  let path = urlOrPath.trim() || "/"
  try {
    if (/^https?:\/\//i.test(path)) {
      const u = new URL(path)
      path = u.pathname + u.search
    }
  } catch {
    path = urlOrPath
  }
  if (!path.startsWith("/")) path = `/${path}`
  if (path === "/robots.txt") {
    return { allowed: true, matchedAgent: null, rule: null }
  }
  const ua = userAgent.trim().toLowerCase()
  let bestToken = ""
  let matched: ParsedRobotsGroup[] = []
  for (const group of robots.groups) {
    for (const agent of group.userAgents) {
      const token = agent.toLowerCase()
      if (token === "*" || !ua.includes(token)) continue
      if (token.length > bestToken.length) {
        bestToken = token
        matched = [group]
      } else if (token === bestToken && !matched.includes(group)) {
        matched.push(group)
      }
    }
  }
  let agentLabel: string | null = bestToken || null
  if (matched.length === 0) {
    matched = robots.groups.filter((g) => g.userAgents.includes("*"))
    agentLabel = matched.length ? "*" : null
  }
  const rules = matched.flatMap((g) => g.rules)
  let best: ParsedRobotsRule | null = null
  for (const rule of rules) {
    if (!patternToRegex(rule.pattern).test(path)) continue
    if (
      !best ||
      rule.pattern.length > best.pattern.length ||
      (rule.pattern.length === best.pattern.length && rule.type === "allow")
    ) {
      best = rule
    }
  }
  return {
    allowed: !best || best.type === "allow",
    matchedAgent: agentLabel,
    rule: best,
  }
}

export type ChangeFreq =
  "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"

export interface SitemapOptions {
  baseUrl?: string
  lastmod?: string | null
  changefreq?: ChangeFreq | null
  priority?: number | null
  priorityByDepth?: boolean
  dedupe?: boolean
  sort?: boolean
  maxPerFile?: number
}

export interface SitemapEntry {
  loc: string
  lastmod: string | null
  changefreq: ChangeFreq | null
  priority: number | null
}

export interface SitemapResult {
  entries: SitemapEntry[]
  files: Array<{ name: string; xml: string }>
  index: string | null
  invalid: string[]
  duplicates: number
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function depthPriority(url: URL): number {
  const depth = url.pathname.split("/").filter(Boolean).length
  return Math.max(0.1, Math.round((1 - depth * 0.2) * 10) / 10)
}

function renderUrlset(entries: SitemapEntry[]): string {
  const body = entries
    .map((e) => {
      const parts = [`    <loc>${escapeXml(e.loc)}</loc>`]
      if (e.lastmod)
        parts.push(`    <lastmod>${escapeXml(e.lastmod)}</lastmod>`)
      if (e.changefreq)
        parts.push(`    <changefreq>${e.changefreq}</changefreq>`)
      if (e.priority !== null)
        parts.push(`    <priority>${e.priority.toFixed(1)}</priority>`)
      return `  <url>\n${parts.join("\n")}\n  </url>`
    })
    .join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

export function buildSitemap(
  input: string,
  options: SitemapOptions = {}
): SitemapResult {
  const invalid: string[] = []
  const seen = new Set<string>()
  let duplicates = 0
  const entries: SitemapEntry[] = []
  for (const raw of input.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith("#")) continue
    const [urlPart, lastmodPart] = line.split(/[\s,]+/)
    let url: URL
    try {
      url = options.baseUrl
        ? new URL(urlPart, options.baseUrl)
        : new URL(urlPart)
    } catch {
      invalid.push(line)
      continue
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      invalid.push(line)
      continue
    }
    url.hash = ""
    const loc = url.toString()
    if (options.dedupe !== false && seen.has(loc)) {
      duplicates++
      continue
    }
    seen.add(loc)
    const lastmod =
      lastmodPart && /^\d{4}-\d{2}-\d{2}/.test(lastmodPart)
        ? lastmodPart
        : (options.lastmod ?? null)
    entries.push({
      loc,
      lastmod,
      changefreq: options.changefreq ?? null,
      priority: options.priorityByDepth
        ? depthPriority(url)
        : (options.priority ?? null),
    })
  }
  if (options.sort) entries.sort((a, b) => a.loc.localeCompare(b.loc))
  const max = Math.max(1, Math.min(50000, options.maxPerFile ?? 50000))
  const files: Array<{ name: string; xml: string }> = []
  for (let i = 0; i < entries.length; i += max) {
    const chunk = entries.slice(i, i + max)
    const name =
      entries.length > max ? `sitemap-${files.length + 1}.xml` : "sitemap.xml"
    files.push({ name, xml: renderUrlset(chunk) })
  }
  let index: string | null = null
  if (files.length > 1) {
    const origin = entries[0] ? new URL(entries[0].loc).origin : ""
    const today = options.lastmod ?? null
    const body = files
      .map((f) => {
        const lines = [`    <loc>${escapeXml(`${origin}/${f.name}`)}</loc>`]
        if (today) lines.push(`    <lastmod>${escapeXml(today)}</lastmod>`)
        return `  <sitemap>\n${lines.join("\n")}\n  </sitemap>`
      })
      .join("\n")
    index = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`
  }
  return { entries, files, index, invalid, duplicates }
}

export type WifiSecurity = "WPA" | "WEP" | "nopass"

export interface WifiConfig {
  ssid: string
  password: string
  security: WifiSecurity
  hidden: boolean
}

export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1")
}

export function buildWifiPayload(config: WifiConfig): string {
  const parts = [`T:${config.security}`, `S:${escapeWifiValue(config.ssid)}`]
  if (config.security !== "nopass") {
    parts.push(`P:${escapeWifiValue(config.password)}`)
  }
  if (config.hidden) parts.push("H:true")
  return `WIFI:${parts.join(";")};;`
}

export function validateWifiConfig(config: WifiConfig): string[] {
  const issues: string[] = []
  const ssidBytes = new TextEncoder().encode(config.ssid).length
  if (ssidBytes === 0) issues.push("SSID is required")
  if (ssidBytes > 32) issues.push(`SSID is ${ssidBytes} bytes; the limit is 32`)
  if (config.security === "WPA") {
    const len = config.password.length
    const isHexKey = /^[0-9a-fA-F]{64}$/.test(config.password)
    if (!isHexKey && (len < 8 || len > 63)) {
      issues.push(
        "WPA passphrase must be 8–63 characters (or a 64-digit hex key)"
      )
    }
  }
  if (config.security === "WEP") {
    const p = config.password
    const ok =
      p.length === 5 ||
      p.length === 13 ||
      (/^[0-9a-fA-F]+$/.test(p) && (p.length === 10 || p.length === 26))
    if (!ok)
      issues.push("WEP key must be 5 or 13 characters, or 10 or 26 hex digits")
  }
  return issues
}

export interface EnvEntry {
  key: string
  value: string
  line: number
}

export interface EnvIssue {
  line: number
  message: string
}

export interface ParsedEnv {
  entries: EnvEntry[]
  issues: EnvIssue[]
}

const ENV_KEY = /^[A-Za-z_][A-Za-z0-9_.-]*$/

export function parseDotenv(text: string): ParsedEnv {
  const entries: EnvEntry[] = []
  const issues: EnvIssue[] = []
  const lines = text.split(/\r?\n/)
  const seen = new Map<string, number>()
  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1
    let line = lines[i].trim()
    if (!line || line.startsWith("#")) continue
    line = line.replace(/^export\s+/, "")
    const eq = line.indexOf("=")
    if (eq === -1) {
      issues.push({ line: lineNo, message: "Missing '='" })
      continue
    }
    const key = line.slice(0, eq).trim()
    let rest = line.slice(eq + 1).trimStart()
    let value: string
    const quote = rest[0]
    if (quote === '"' || quote === "'" || quote === "`") {
      const findClose = (text: string) => {
        for (let k = 0; k < text.length; k++) {
          if (quote === '"' && text[k] === "\\") {
            k++
            continue
          }
          if (text[k] === quote) return k
        }
        return -1
      }
      let body = rest.slice(1)
      let closeIdx = findClose(body)
      while (closeIdx === -1 && i + 1 < lines.length) {
        i++
        body += `\n${lines[i]}`
        closeIdx = findClose(body)
      }
      if (closeIdx === -1) {
        issues.push({ line: lineNo, message: "Unclosed quote" })
        value = body
      } else {
        value = body.slice(0, closeIdx)
      }
      if (quote === '"') {
        value = value
          .replace(/\\n/g, "\n")
          .replace(/\\r/g, "\r")
          .replace(/\\t/g, "\t")
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, "\\")
      }
    } else {
      rest = rest.replace(/\s+#.*$/, "")
      value = rest.trim()
    }
    if (!ENV_KEY.test(key)) {
      issues.push({ line: lineNo, message: `Invalid key '${key}'` })
    }
    if (seen.has(key)) {
      issues.push({
        line: lineNo,
        message: `Duplicate key '${key}' (first on line ${seen.get(key)}); last value wins`,
      })
      const idx = entries.findIndex((e) => e.key === key)
      if (idx !== -1) entries.splice(idx, 1)
    }
    seen.set(key, lineNo)
    if (value === "")
      issues.push({ line: lineNo, message: `'${key}' is empty` })
    entries.push({ key, value, line: lineNo })
  }
  return { entries, issues }
}

function quoteEnvValue(value: string): string {
  if (value === "") return ""
  if (/^[A-Za-z0-9_./:@%+,-]+$/.test(value)) return value
  return `"${value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\t/g, "\\t")}"`
}

export function envToObject(entries: EnvEntry[]): Record<string, string> {
  return Object.fromEntries(entries.map((e) => [e.key, e.value]))
}

export function envExample(entries: EnvEntry[]): string {
  return (
    entries.map((e) => `${e.key}=`).join("\n") + (entries.length ? "\n" : "")
  )
}

export function objectToDotenv(value: unknown, separator = "__"): string {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("JSON input must be an object")
  }
  const lines: string[] = []
  const walk = (v: unknown, prefix: string) => {
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      for (const [k, child] of Object.entries(v)) {
        const key = k.replace(/[^A-Za-z0-9_]/g, "_").toUpperCase()
        walk(child, prefix ? `${prefix}${separator}${key}` : key)
      }
      return
    }
    const str =
      v === null || v === undefined
        ? ""
        : typeof v === "string"
          ? v
          : Array.isArray(v)
            ? JSON.stringify(v)
            : String(v)
    lines.push(`${prefix}=${quoteEnvValue(str)}`)
  }
  walk(value, "")
  return lines.join("\n") + (lines.length ? "\n" : "")
}

export function entriesToDotenv(entries: EnvEntry[]): string {
  return (
    entries.map((e) => `${e.key}=${quoteEnvValue(e.value)}`).join("\n") +
    (entries.length ? "\n" : "")
  )
}

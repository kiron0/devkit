export type Severity = "error" | "warning" | "info"

export interface Issue {
  severity: Severity
  message: string
}

export type SpfQualifier = "+" | "-" | "~" | "?"

export interface SpfTerm {
  raw: string
  kind: "mechanism" | "modifier"
  qualifier: SpfQualifier
  name: string
  value: string
}

export interface SpfParse {
  terms: SpfTerm[]
  lookups: number
  issues: Issue[]
}

const SPF_MECHANISMS = new Set([
  "all",
  "include",
  "a",
  "mx",
  "ptr",
  "ip4",
  "ip6",
  "exists",
])
const LOOKUP_TERMS = new Set([
  "include",
  "a",
  "mx",
  "ptr",
  "exists",
  "redirect",
])

function validIpv4Cidr(v: string): boolean {
  const [ip, cidr] = v.split("/")
  const parts = ip.split(".")
  if (
    parts.length !== 4 ||
    parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)
  )
    return false
  return cidr === undefined || (/^\d{1,2}$/.test(cidr) && Number(cidr) <= 32)
}

function validIpv6Cidr(v: string): boolean {
  const [ip, cidr] = v.split("/")
  if (!/^[0-9a-f:.]+$/i.test(ip) || !ip.includes(":")) return false
  if ((ip.match(/::/g) ?? []).length > 1) return false
  return cidr === undefined || (/^\d{1,3}$/.test(cidr) && Number(cidr) <= 128)
}

export function parseSpf(record: string): SpfParse {
  const issues: Issue[] = []
  const text = record.trim().replace(/^"|"$/g, "").replace(/"\s*"/g, "")
  const tokens = text.split(/\s+/).filter(Boolean)
  if (tokens[0]?.toLowerCase() !== "v=spf1") {
    issues.push({ severity: "error", message: "Record must start with v=spf1" })
  }
  const terms: SpfTerm[] = []
  let lookups = 0
  let sawAll = false
  const seen = new Set<string>()
  for (const raw of tokens.slice(
    tokens[0]?.toLowerCase() === "v=spf1" ? 1 : 0
  )) {
    const modifier = /^([a-z][a-z0-9_.-]*)=(.*)$/i.exec(raw)
    if (modifier) {
      const name = modifier[1].toLowerCase()
      terms.push({
        raw,
        kind: "modifier",
        qualifier: "+",
        name,
        value: modifier[2],
      })
      if (name === "redirect") {
        lookups++
        if (sawAll)
          issues.push({
            severity: "warning",
            message:
              "redirect= is ignored because the record has an all mechanism",
          })
      } else if (name !== "exp") {
        issues.push({
          severity: "info",
          message: `Unknown modifier ${name}= is ignored`,
        })
      }
      continue
    }
    const m = /^([+\-~?]?)([a-z0-9]+)(?::([^/]*))?(\/.*)?$/i.exec(raw)
    if (!m || !SPF_MECHANISMS.has(m[2].toLowerCase())) {
      issues.push({ severity: "error", message: `Unknown term '${raw}'` })
      continue
    }
    const qualifier = (m[1] || "+") as SpfQualifier
    const name = m[2].toLowerCase()
    const value = `${m[3] ?? ""}${m[4] ?? ""}`
    if (sawAll)
      issues.push({
        severity: "warning",
        message: `'${raw}' comes after all and is never evaluated`,
      })
    if (seen.has(raw.toLowerCase()))
      issues.push({ severity: "warning", message: `Duplicate term '${raw}'` })
    seen.add(raw.toLowerCase())
    if (LOOKUP_TERMS.has(name)) lookups++
    if (name === "ptr")
      issues.push({
        severity: "warning",
        message: "ptr is deprecated (RFC 7208) and slow; avoid it",
      })
    if ((name === "include" || name === "exists") && !m[3]) {
      issues.push({
        severity: "error",
        message: `${name} needs a domain, e.g. ${name}:_spf.example.com`,
      })
    }
    if (name === "ip4" && !validIpv4Cidr(m[3] ? value : ""))
      issues.push({
        severity: "error",
        message: `Invalid IPv4 address or range '${value}'`,
      })
    if (name === "ip6" && !validIpv6Cidr(m[3] ? value : ""))
      issues.push({
        severity: "error",
        message: `Invalid IPv6 address or range '${value}'`,
      })
    if (name === "all") {
      sawAll = true
      if (qualifier === "+")
        issues.push({
          severity: "error",
          message: "+all lets any server send mail for this domain",
        })
      if (qualifier === "?")
        issues.push({
          severity: "warning",
          message: "?all is neutral and gives receivers no guidance",
        })
    }
    terms.push({ raw, kind: "mechanism", qualifier, name, value })
  }
  if (!sawAll && !terms.some((t) => t.name === "redirect")) {
    issues.push({
      severity: "warning",
      message:
        "No all mechanism or redirect=; unmatched senders get a neutral result. End with ~all or -all",
    })
  }
  if (lookups > 10) {
    issues.push({
      severity: "error",
      message: `${lookups} DNS-lookup terms; SPF allows at most 10 (includes count their own lookups too)`,
    })
  } else if (lookups > 7) {
    issues.push({
      severity: "warning",
      message: `${lookups} direct DNS lookups; nested includes may push the total past the limit of 10`,
    })
  }
  if (text.length > 255) {
    issues.push({
      severity: "info",
      message: `Record is ${text.length} characters; split it into quoted strings of at most 255 characters`,
    })
  }
  return { terms, lookups, issues }
}

export const SPF_PROVIDERS = [
  { id: "google", label: "Google Workspace", include: "_spf.google.com" },
  {
    id: "microsoft",
    label: "Microsoft 365",
    include: "spf.protection.outlook.com",
  },
  { id: "amazonses", label: "Amazon SES", include: "amazonses.com" },
  { id: "sendgrid", label: "SendGrid", include: "sendgrid.net" },
  { id: "mailgun", label: "Mailgun", include: "mailgun.org" },
  {
    id: "mailchimp",
    label: "Mailchimp / Mandrill",
    include: "servers.mcsv.net",
  },
  { id: "postmark", label: "Postmark", include: "spf.mtasv.net" },
  { id: "zoho", label: "Zoho Mail", include: "zoho.com" },
]

export interface SpfBuild {
  mx: boolean
  a: boolean
  ip4: string[]
  ip6: string[]
  includes: string[]
  all: SpfQualifier
}

export function buildSpf(cfg: SpfBuild): string {
  const parts = ["v=spf1"]
  if (cfg.mx) parts.push("mx")
  if (cfg.a) parts.push("a")
  for (const ip of cfg.ip4.map((s) => s.trim()).filter(Boolean))
    parts.push(`ip4:${ip}`)
  for (const ip of cfg.ip6.map((s) => s.trim()).filter(Boolean))
    parts.push(`ip6:${ip}`)
  for (const inc of cfg.includes.map((s) => s.trim()).filter(Boolean))
    parts.push(`include:${inc}`)
  parts.push(`${cfg.all === "+" ? "" : cfg.all}all`)
  return parts.join(" ")
}

export interface DmarcConfig {
  p: "none" | "quarantine" | "reject"
  sp?: "none" | "quarantine" | "reject" | ""
  pct?: number
  rua: string[]
  ruf: string[]
  adkim: "r" | "s"
  aspf: "r" | "s"
  fo: string
  ri?: number
}

export function buildDmarc(c: DmarcConfig): string {
  const parts = ["v=DMARC1", `p=${c.p}`]
  if (c.sp) parts.push(`sp=${c.sp}`)
  const rua = c.rua.map((s) => s.trim()).filter(Boolean)
  const ruf = c.ruf.map((s) => s.trim()).filter(Boolean)
  const mailto = (s: string) => (/^mailto:/i.test(s) ? s : `mailto:${s}`)
  if (rua.length) parts.push(`rua=${rua.map(mailto).join(",")}`)
  if (ruf.length) parts.push(`ruf=${ruf.map(mailto).join(",")}`)
  if (c.pct !== undefined && c.pct !== 100) parts.push(`pct=${c.pct}`)
  if (c.adkim === "s") parts.push("adkim=s")
  if (c.aspf === "s") parts.push("aspf=s")
  if (c.fo && c.fo !== "0" && ruf.length) parts.push(`fo=${c.fo}`)
  if (c.ri && c.ri !== 86400) parts.push(`ri=${c.ri}`)
  return parts.join("; ")
}

export interface DmarcParse {
  tags: Array<{ tag: string; value: string; meaning: string }>
  issues: Issue[]
}

const DMARC_MEANING: Record<string, string> = {
  v: "Version",
  p: "Policy for the domain",
  sp: "Policy for subdomains",
  pct: "Percent of failing mail the policy applies to",
  rua: "Aggregate report recipients",
  ruf: "Forensic report recipients",
  adkim: "DKIM alignment (r relaxed, s strict)",
  aspf: "SPF alignment (r relaxed, s strict)",
  fo: "Failure reporting options",
  ri: "Aggregate report interval (seconds)",
  rf: "Forensic report format",
  np: "Policy for non-existent subdomains",
  t: "Testing mode",
  psd: "Public suffix domain flag",
}

export function parseDmarc(record: string): DmarcParse {
  const issues: Issue[] = []
  const text = record.trim().replace(/^"|"$/g, "")
  const pairs = text
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const idx = s.indexOf("=")
      return idx === -1
        ? { tag: s.toLowerCase(), value: "" }
        : {
            tag: s.slice(0, idx).trim().toLowerCase(),
            value: s.slice(idx + 1).trim(),
          }
    })
  if (pairs[0]?.tag !== "v" || pairs[0].value !== "DMARC1") {
    issues.push({
      severity: "error",
      message: "Record must start with v=DMARC1",
    })
  }
  const get = (t: string) => pairs.find((p) => p.tag === t)?.value
  const policies = ["none", "quarantine", "reject"]
  const p = get("p")
  if (!p) issues.push({ severity: "error", message: "Missing required p= tag" })
  else if (!policies.includes(p))
    issues.push({
      severity: "error",
      message: `p=${p} is invalid; use none, quarantine, or reject`,
    })
  else if (p === "none")
    issues.push({
      severity: "warning",
      message: "p=none only monitors; failing mail is still delivered",
    })
  if (pairs.length > 1 && pairs[1].tag !== "p")
    issues.push({
      severity: "warning",
      message: "p= should come right after v=DMARC1",
    })
  for (const t of ["sp", "np"]) {
    const v = get(t)
    if (v && !policies.includes(v))
      issues.push({ severity: "error", message: `${t}=${v} is invalid` })
  }
  const pct = get("pct")
  if (pct !== undefined && !(/^\d+$/.test(pct) && Number(pct) <= 100)) {
    issues.push({ severity: "error", message: `pct=${pct} must be 0–100` })
  } else if (pct !== undefined && Number(pct) < 100) {
    issues.push({
      severity: "info",
      message: `Policy applies to ${pct}% of failing mail`,
    })
  }
  for (const t of ["adkim", "aspf"]) {
    const v = get(t)
    if (v && v !== "r" && v !== "s")
      issues.push({ severity: "error", message: `${t}=${v} must be r or s` })
  }
  for (const t of ["rua", "ruf"]) {
    const v = get(t)
    if (v) {
      for (const uri of v.split(",")) {
        if (
          !/^mailto:[^@\s]+@[^@\s]+\.[^@\s!]+(![0-9]+[kmgt]?)?$/i.test(
            uri.trim()
          )
        ) {
          issues.push({
            severity: "error",
            message: `${t} entry '${uri.trim()}' must be mailto:address@domain`,
          })
        }
      }
    }
  }
  if (!get("rua"))
    issues.push({
      severity: "warning",
      message: "No rua= address, so you will not receive aggregate reports",
    })
  const fo = get("fo")
  if (fo && !fo.split(":").every((x) => ["0", "1", "d", "s"].includes(x))) {
    issues.push({
      severity: "error",
      message: `fo=${fo} must be 0, 1, d, s, or a colon-separated mix`,
    })
  }
  for (const { tag } of pairs) {
    if (!(tag in DMARC_MEANING))
      issues.push({ severity: "warning", message: `Unknown tag ${tag}=` })
  }
  return {
    tags: pairs.map((p) => ({
      ...p,
      meaning: DMARC_MEANING[p.tag] ?? "Unknown tag",
    })),
    issues,
  }
}

export interface EmailHeader {
  name: string
  value: string
}

export interface Hop {
  index: number
  from: string | null
  by: string | null
  with: string | null
  date: Date | null
  delaySeconds: number | null
  raw: string
}

export interface AuthResult {
  method: string
  result: string
  detail: string
}

export interface EmailAnalysis {
  headers: EmailHeader[]
  summary: Array<{ label: string; value: string }>
  hops: Hop[]
  totalSeconds: number | null
  auth: AuthResult[]
  dkim: Array<{ domain: string; selector: string; algorithm: string }>
  warnings: string[]
}

export function parseEmailHeaders(raw: string): EmailHeader[] {
  const text = raw.replace(/\r\n/g, "\n")
  const block = text.split(/\n\s*\n/)[0]
  const headers: EmailHeader[] = []
  for (const line of block.split("\n")) {
    if (/^[ \t]/.test(line) && headers.length) {
      headers[headers.length - 1].value += ` ${line.trim()}`
      continue
    }
    const idx = line.indexOf(":")
    if (idx <= 0) continue
    headers.push({
      name: line.slice(0, idx).trim(),
      value: line.slice(idx + 1).trim(),
    })
  }
  return headers
}

function stripComments(s: string): string {
  let out = ""
  let depth = 0
  for (const ch of s) {
    if (ch === "(") depth++
    else if (ch === ")" && depth > 0) depth--
    else if (depth === 0) out += ch
  }
  return out.replace(/\s+/g, " ").trim()
}

export function parseEmailDate(value: string): Date | null {
  const clean = stripComments(value)
  const t = Date.parse(clean)
  return Number.isNaN(t) ? null : new Date(t)
}

function parseReceived(value: string, index: number): Hop {
  const semi = value.lastIndexOf(";")
  const head = semi >= 0 ? value.slice(0, semi) : value
  const date = semi >= 0 ? parseEmailDate(value.slice(semi + 1)) : null
  const grab = (kw: string) => {
    const m = new RegExp(
      `\\b${kw}\\s+([^\\s;]+(?:\\s*\\([^)]*\\))?)`,
      "i"
    ).exec(head)
    return m ? m[1].replace(/\s+/g, " ") : null
  }
  return {
    index,
    from: grab("from"),
    by: grab("by"),
    with: grab("with"),
    date,
    delaySeconds: null,
    raw: value,
  }
}

function domainOf(address: string | null | undefined): string | null {
  if (!address) return null
  const m = /@([A-Za-z0-9.-]+)/.exec(address)
  return m ? m[1].toLowerCase() : null
}

export function analyzeEmailHeaders(raw: string): EmailAnalysis {
  const headers = parseEmailHeaders(raw)
  const get = (name: string) =>
    headers.find((h) => h.name.toLowerCase() === name)?.value ?? null
  const all = (name: string) =>
    headers.filter((h) => h.name.toLowerCase() === name).map((h) => h.value)

  const received = all("received")
  const hops = received
    .map((v, i) => parseReceived(v, i))
    .reverse()
    .map((h, i) => ({ ...h, index: i + 1 }))
  for (let i = 1; i < hops.length; i++) {
    const prev = hops[i - 1].date
    const cur = hops[i].date
    if (prev && cur)
      hops[i].delaySeconds = Math.round((cur.getTime() - prev.getTime()) / 1000)
  }
  const dated = hops.filter((h) => h.date)
  const totalSeconds =
    dated.length >= 2
      ? Math.round(
          (dated[dated.length - 1].date!.getTime() - dated[0].date!.getTime()) /
            1000
        )
      : null

  const auth: AuthResult[] = []
  for (const value of [
    ...all("authentication-results"),
    ...all("arc-authentication-results"),
  ]) {
    for (const part of value.split(";").slice(1)) {
      const m = /^\s*([a-z0-9-]+)\s*=\s*([a-z]+)(.*)$/i.exec(part.trim())
      if (m)
        auth.push({
          method: m[1].toLowerCase(),
          result: m[2].toLowerCase(),
          detail: stripComments(m[3]).trim(),
        })
    }
  }
  const spfHeader = get("received-spf")
  if (spfHeader && !auth.some((a) => a.method === "spf")) {
    const m = /^([a-z]+)/i.exec(spfHeader)
    if (m)
      auth.push({
        method: "spf",
        result: m[1].toLowerCase(),
        detail: stripComments(spfHeader.slice(m[1].length)).slice(0, 160),
      })
  }

  const dkim = all("dkim-signature").map((sig) => {
    const tag = (t: string) =>
      new RegExp(`(?:^|;)\\s*${t}=([^;]+)`, "i").exec(sig)?.[1].trim() ?? ""
    return { domain: tag("d"), selector: tag("s"), algorithm: tag("a") }
  })

  const summary = [
    ["From", get("from")],
    ["To", get("to")],
    ["Cc", get("cc")],
    ["Subject", get("subject")],
    ["Date", get("date")],
    ["Message-ID", get("message-id")],
    ["Return-Path", get("return-path")],
    ["Reply-To", get("reply-to")],
    ["Mailer", get("x-mailer") ?? get("user-agent")],
  ]
    .filter((x): x is [string, string] => !!x[1])
    .map(([label, value]) => ({ label, value }))

  const warnings: string[] = []
  const fromDomain = domainOf(get("from"))
  const returnDomain = domainOf(get("return-path"))
  const replyDomain = domainOf(get("reply-to"))
  if (
    fromDomain &&
    returnDomain &&
    !returnDomain.endsWith(fromDomain) &&
    !fromDomain.endsWith(returnDomain)
  ) {
    warnings.push(
      `Return-Path domain (${returnDomain}) differs from From domain (${fromDomain}); normal for mailing services, suspicious otherwise`
    )
  }
  if (fromDomain && replyDomain && replyDomain !== fromDomain) {
    warnings.push(
      `Reply-To goes to ${replyDomain}, not the sender's domain ${fromDomain}`
    )
  }
  for (const a of auth) {
    if (["fail", "softfail", "permerror", "temperror"].includes(a.result)) {
      warnings.push(`${a.method.toUpperCase()} result is ${a.result}`)
    }
  }
  for (const h of hops) {
    if (h.delaySeconds !== null && h.delaySeconds < -60)
      warnings.push(
        `Hop ${h.index} is timestamped before the previous hop (clock skew)`
      )
    if (h.delaySeconds !== null && h.delaySeconds > 600)
      warnings.push(
        `Hop ${h.index} took ${Math.round(h.delaySeconds / 60)} minutes`
      )
  }
  if (!headers.length)
    warnings.push("No headers found; paste the full raw message source")

  return { headers, summary, hops, totalSeconds, auth, dkim, warnings }
}

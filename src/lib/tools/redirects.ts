export type RedirectTarget =
  "nginx" | "apache" | "netlify" | "vercel" | "nextjs" | "cloudflare"

export interface RedirectRule {
  line: number
  from: string
  to: string
  status: number
}

export interface RedirectPlan {
  rules: RedirectRule[]
  errors: string[]
  warnings: string[]
}

export const REDIRECT_TARGETS: Array<{
  id: RedirectTarget
  label: string
  file: string
  language: string
}> = [
  { id: "nginx", label: "Nginx", file: "redirects.conf", language: "nginx" },
  { id: "apache", label: "Apache", file: ".htaccess", language: "apacheconf" },
  { id: "netlify", label: "Netlify", file: "_redirects", language: "text" },
  { id: "vercel", label: "Vercel", file: "vercel.json", language: "json" },
  {
    id: "nextjs",
    label: "Next.js",
    file: "next.config.ts",
    language: "typescript",
  },
  {
    id: "cloudflare",
    label: "Cloudflare Bulk",
    file: "redirects.csv",
    language: "text",
  },
]

const STATUSES = new Set([301, 302, 303, 307, 308])

export function parseRedirects(
  text: string,
  defaultStatus = 301
): RedirectPlan {
  const rules: RedirectRule[] = []
  const errors: string[] = []
  const warnings: string[] = []

  text.split(/\r?\n/).forEach((raw, i) => {
    const content = raw.trim()
    const line = i + 1
    if (!content || content.startsWith("#")) return
    const parts = content
      .split(/\s*(?:=>|->|→|,|\t)\s*|\s+/)
      .map((part) => part.replace(/^["']|["']$/g, ""))
      .filter(Boolean)
    const [from, to, code] = parts
    if (!to) {
      errors.push(`Line ${line}: add a destination after ${from}`)
      return
    }
    if (parts.length > 3) {
      errors.push(`Line ${line}: too many values; encode spaces as %20`)
      return
    }
    const status = code === undefined ? defaultStatus : Number(code)
    if (!STATUSES.has(status)) {
      errors.push(`Line ${line}: ${code} is not a redirect status`)
      return
    }
    let source = from
    if (/^https?:\/\//i.test(from)) {
      try {
        const url = new URL(from)
        source = url.pathname + url.search
      } catch {
        errors.push(`Line ${line}: ${from} is not a valid URL`)
        return
      }
    }
    if (!source.startsWith("/")) source = `/${source}`
    if (!/^(?:https?:\/\/|\/)/i.test(to)) {
      errors.push(`Line ${line}: the destination must start with / or https://`)
      return
    }
    if (/["\r\n;{}]/.test(source + to)) {
      errors.push(`Line ${line}: quotes, semicolons and braces are not allowed`)
      return
    }
    rules.push({ line, from: source, to, status })
  })

  const bySource = new Map<string, RedirectRule>()
  for (const rule of rules) {
    const earlier = bySource.get(rule.from)
    if (earlier) {
      warnings.push(
        `Line ${rule.line}: ${rule.from} already redirects on line ${earlier.line}`
      )
    } else {
      bySource.set(rule.from, rule)
    }
  }
  for (const rule of bySource.values()) {
    const seen = new Set([rule.from])
    let next = bySource.get(rule.to)
    let hops = 1
    let target = rule.to
    if (rule.to === rule.from) {
      errors.push(`Line ${rule.line}: ${rule.from} redirects to itself`)
      continue
    }
    while (next) {
      if (seen.has(next.from)) break
      seen.add(next.from)
      target = next.to
      hops++
      next = bySource.get(next.to)
    }
    if (next) {
      errors.push(`Line ${rule.line}: ${rule.from} ends in a redirect loop`)
    } else if (hops > 1) {
      warnings.push(
        `Line ${rule.line}: ${rule.from} takes ${hops} hops; point it straight to ${target}`
      )
    }
  }
  return { rules: [...bySource.values()], errors, warnings }
}

export function flattenRedirects(rules: RedirectRule[]): RedirectRule[] {
  const bySource = new Map(rules.map((rule) => [rule.from, rule]))
  return rules.map((rule) => {
    const seen = new Set([rule.from])
    let to = rule.to
    let next = bySource.get(to)
    while (next && !seen.has(next.from)) {
      seen.add(next.from)
      to = next.to
      next = bySource.get(to)
    }
    return next ? rule : { ...rule, to }
  })
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function splitSource(from: string): { path: string; query: string } {
  const mark = from.indexOf("?")
  return mark === -1
    ? { path: from, query: "" }
    : { path: from.slice(0, mark), query: from.slice(mark + 1) }
}

export function renderRedirects(
  rules: RedirectRule[],
  target: RedirectTarget,
  siteUrl = "https://example.com"
): string {
  switch (target) {
    case "nginx": {
      const plain = rules.filter((rule) => !rule.from.includes("?"))
      const withQuery = rules.filter((rule) => rule.from.includes("?"))
      return [
        ...plain.map((rule) => {
          const { path } = splitSource(rule.from)
          return path.endsWith("*")
            ? `location ^~ ${path.slice(0, -1)} { return ${rule.status} ${rule.to}; }`
            : `location = ${path} { return ${rule.status} ${rule.to}; }`
        }),
        ...withQuery.map(
          (rule) =>
            `if ($request_uri = "${rule.from}") { return ${rule.status} ${rule.to}; }`
        ),
      ].join("\n")
    }
    case "apache":
      return [
        "RewriteEngine On",
        ...rules.flatMap((rule) => {
          const { path, query } = splitSource(rule.from)
          const wild = path.endsWith("*")
          const pattern = escapeRegex(
            path.replace(/^\//, "").replace(/\*$/, "")
          )
          const flags = `[R=${rule.status},L,NE${query ? ",QSD" : ""}]`
          return [
            ...(query
              ? [`RewriteCond %{QUERY_STRING} ^${escapeRegex(query)}$`]
              : []),
            `RewriteRule ^${pattern}${wild ? "" : "/?$"} ${rule.to.replace(/%/g, "\\%")} ${flags}`,
          ]
        }),
      ].join("\n")
    case "netlify": {
      const width = Math.max(0, ...rules.map((rule) => rule.from.length))
      return rules
        .map((rule) => {
          const { path, query } = splitSource(rule.from)
          const source = query
            ? `${path} ${query.split("&").join(" ")}`
            : path.padEnd(width)
          return `${source}  ${rule.to}  ${rule.status}!`
        })
        .join("\n")
    }
    case "vercel":
    case "nextjs": {
      const list = rules.map((rule) => {
        const { path, query } = splitSource(rule.from)
        const source = path.replace(/[():+?]/g, "\\$&").replace(/\*$/, ":path*")
        return {
          source,
          ...(query
            ? {
                has: [...new URLSearchParams(query)].map(([key, value]) => ({
                  type: "query",
                  key,
                  value,
                })),
              }
            : {}),
          destination: rule.to,
          ...(rule.status === 308 || rule.status === 307
            ? { permanent: rule.status === 308 }
            : { statusCode: rule.status }),
        }
      })
      if (target === "vercel")
        return JSON.stringify({ redirects: list }, null, 2)
      const body = JSON.stringify(list, null, 2)
        .replace(/"([A-Za-z]+)":/g, "$1:")
        .replace(/\n/g, "\n    ")
      return [
        'import type { NextConfig } from "next"',
        "",
        "const nextConfig: NextConfig = {",
        "  async redirects() {",
        `    return ${body}`,
        "  },",
        "}",
        "",
        "export default nextConfig",
      ].join("\n")
    }
    case "cloudflare": {
      const base = siteUrl.trim().replace(/\/+$/, "") || "https://example.com"
      return rules
        .map((rule) => {
          const wild = rule.from.endsWith("*")
          const to = rule.to.startsWith("/") ? base + rule.to : rule.to
          return [
            base + rule.from.replace(/\*$/, ""),
            to,
            rule.status,
            "FALSE",
            "FALSE",
            wild ? "TRUE" : "FALSE",
            "FALSE",
          ].join(",")
        })
        .join("\n")
    }
  }
}

export interface ShareLinkResult {
  platform: string
  url: string
  htmlAnchor: string
}

export function generateSocialShareLinks(opts: {
  url: string
  title: string
  description: string
  hashtags: string
}): ShareLinkResult[] {
  const u = encodeURIComponent(opts.url.trim() || "https://example.com")
  const t = encodeURIComponent(opts.title.trim())
  const d = encodeURIComponent(opts.description.trim())
  const tags = encodeURIComponent(
    opts.hashtags
      .split(",")
      .map((s) => s.trim().replace(/^#/, ""))
      .filter(Boolean)
      .join(",")
  )

  const links: Array<{ platform: string; url: string }> = [
    {
      platform: "X (Twitter)",
      url: `https://twitter.com/intent/tweet?url=${u}&text=${t}${tags ? `&hashtags=${tags}` : ""}`,
    },
    {
      platform: "LinkedIn",
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    },
    {
      platform: "Facebook",
      url: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
    {
      platform: "Reddit",
      url: `https://www.reddit.com/submit?url=${u}&title=${t}`,
    },
    {
      platform: "WhatsApp",
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${opts.title.trim()} ${opts.url.trim()}`.trim())}`,
    },
    {
      platform: "Telegram",
      url: `https://t.me/share/url?url=${u}&text=${t}`,
    },
    {
      platform: "Hacker News",
      url: `https://news.ycombinator.com/submitlink?u=${u}&t=${t}`,
    },
    {
      platform: "Email",
      url: `mailto:?subject=${t}&body=${d ? `${d}%0A%0A` : ""}${u}`,
    },
  ]

  return links.map((l) => ({
    platform: l.platform,
    url: l.url,
    htmlAnchor: `<a href="${l.url}" target="_blank" rel="noopener noreferrer">Share on ${l.platform}</a>`,
  }))
}

export type AltStatus =
  "good" | "decorative" | "missing" | "generic" | "too-long"

export interface ImageAltAudit {
  src: string
  alt: string | null
  status: AltStatus
  note: string
}

const GENERIC_ALT_RE =
  /^(image|img|photo|picture|pic|untitled|screenshot|[\w.-]+\.(png|jpe?g|webp|gif|svg))$/i

export function auditHtmlAltText(html: string): {
  items: ImageAltAudit[]
  score: number
  missingCount: number
} {
  const items: ImageAltAudit[] = []
  const imgRe = /<img\b([^>]*)>/gi
  let m: RegExpExecArray | null

  while ((m = imgRe.exec(html)) !== null) {
    const attrs = m[1] ?? ""
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']*)["']/i)
    const altMatch = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
    const src = srcMatch ? srcMatch[1] : "(no src)"

    if (!altMatch) {
      items.push({
        src,
        alt: null,
        status: "missing",
        note: "Missing alt attribute",
      })
      continue
    }

    const altVal = (altMatch[1] ?? altMatch[2] ?? "").trim()
    if (altVal === "") {
      items.push({
        src,
        alt: "",
        status: "decorative",
        note: 'Empty alt="" marks image decorative',
      })
    } else if (GENERIC_ALT_RE.test(altVal)) {
      items.push({
        src,
        alt: altVal,
        status: "generic",
        note: "Generic placeholder/filename — write descriptive alt text",
      })
    } else if (altVal.length > 125) {
      items.push({
        src,
        alt: altVal,
        status: "too-long",
        note: `Too long (${altVal.length} chars; keep <= 125)`,
      })
    } else {
      items.push({
        src,
        alt: altVal,
        status: "good",
        note: "Descriptive alt text present",
      })
    }
  }

  const missingCount = items.filter((i) => i.status === "missing").length
  const passingCount = items.filter(
    (i) => i.status === "good" || i.status === "decorative"
  ).length
  const score =
    items.length > 0 ? Math.round((passingCount / items.length) * 100) : 100

  return { items, score, missingCount }
}

export type LinkIssueStatus = "ok" | "broken" | "warning"

export interface LinkAuditEntry {
  url: string
  status: LinkIssueStatus
  reason: string
}

export function auditLinksInput(input: string): {
  entries: LinkAuditEntry[]
  brokenCount: number
  warningCount: number
} {
  const candidates: Array<{ url: string; extraWarning?: string }> = []

  // Extract <a href="...">
  const anchorRe = /<a\b([^>]*)>/gi
  let am: RegExpExecArray | null
  while ((am = anchorRe.exec(input)) !== null) {
    const attrs = am[1] ?? ""
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
    if (hrefMatch) {
      const href = (hrefMatch[1] ?? hrefMatch[2] ?? "").trim()
      const hasBlank = /\btarget\s*=\s*["']_blank["']/i.test(attrs)
      const hasNoopener = /\brel\s*=\s*["'][^"']*noopener/i.test(attrs)
      candidates.push({
        url: href,
        extraWarning:
          hasBlank && !hasNoopener
            ? 'target="_blank" missing rel="noopener"'
            : undefined,
      })
    }
  }

  // Also support plain line-separated URLs or markdown [text](url)
  if (candidates.length === 0) {
    const mdRe = /\[[^\]]+\]\(([^)]+)\)/g
    let mm: RegExpExecArray | null
    while ((mm = mdRe.exec(input)) !== null) {
      candidates.push({ url: mm[1].trim() })
    }
    if (candidates.length === 0) {
      input
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .forEach((url) => candidates.push({ url }))
    }
  }

  const seen = new Set<string>()
  const entries: LinkAuditEntry[] = candidates.map(({ url, extraWarning }) => {
    if (!url || url === "#" || /^javascript:/i.test(url)) {
      return {
        url: url || "(empty href)",
        status: "broken",
        reason:
          url === "#"
            ? "Placeholder '#' anchor href"
            : url
              ? "Unsafe or dead javascript: pseudo-link"
              : "Empty href attribute",
      }
    }

    const isDuplicate = seen.has(url)
    seen.add(url)

    if (url.startsWith("/") || url.startsWith("#")) {
      if (extraWarning) {
        return { url, status: "warning", reason: extraWarning }
      }
      return {
        url,
        status: isDuplicate ? "warning" : "ok",
        reason: isDuplicate ? "Duplicate internal link" : "Valid internal path",
      }
    }

    try {
      const parsed = new URL(url)
      if (parsed.protocol === "http:") {
        return {
          url,
          status: "warning",
          reason: extraWarning
            ? `Insecure HTTP + ${extraWarning}`
            : "Unencrypted http:// link (prefer https://)",
        }
      }
      if (extraWarning) {
        return { url, status: "warning", reason: extraWarning }
      }
      if (isDuplicate) {
        return { url, status: "warning", reason: "Duplicate URL on page" }
      }
      return {
        url,
        status: "ok",
        reason: `Valid ${parsed.protocol.replace(":", "").toUpperCase()} URL`,
      }
    } catch {
      return {
        url,
        status: "broken",
        reason: "Malformed URL syntax",
      }
    }
  })

  return {
    entries,
    brokenCount: entries.filter((e) => e.status === "broken").length,
    warningCount: entries.filter((e) => e.status === "warning").length,
  }
}

const SEMANTIC_HTML_TAGS = new Set([
  "article",
  "aside",
  "details",
  "figcaption",
  "figure",
  "footer",
  "header",
  "main",
  "mark",
  "nav",
  "section",
  "summary",
  "time",
])

export function analyzeHtmlTags(html: string): {
  totalTags: number
  uniqueTags: number
  semanticCount: number
  maxDepth: number
  counts: Array<{ tag: string; count: number; semantic: boolean }>
} {
  const clean = html.replace(/<!--[\s\S]*?-->/g, "")
  const freq = new Map<string, number>()
  const voidSet = new Set([
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
  ])

  let depth = 0
  let maxDepth = 0
  let totalTags = 0
  let semanticCount = 0

  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g
  let m: RegExpExecArray | null

  while ((m = tagRe.exec(clean)) !== null) {
    const full = m[0]
    const tag = m[1].toLowerCase()
    const isClosing = full.startsWith("</")
    const isSelf = full.endsWith("/>") || voidSet.has(tag)

    if (isClosing) {
      depth = Math.max(0, depth - 1)
      continue
    }

    totalTags++
    freq.set(tag, (freq.get(tag) ?? 0) + 1)
    if (SEMANTIC_HTML_TAGS.has(tag)) semanticCount++

    if (!isSelf) {
      depth++
      if (depth > maxDepth) maxDepth = depth
    }
  }

  const counts = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({
      tag,
      count,
      semantic: SEMANTIC_HTML_TAGS.has(tag),
    }))

  return {
    totalTags,
    uniqueTags: freq.size,
    semanticCount,
    maxDepth,
    counts,
  }
}

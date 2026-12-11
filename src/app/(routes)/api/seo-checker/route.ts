import { NextRequest, NextResponse } from "next/server"
import { JSDOM } from "jsdom"

import { assertPublicHttpUrl, UnsafeUrlError } from "@/lib/server/ssrf-guard"

const FETCH_TIMEOUT_MS = 15_000
const MAX_REDIRECTS = 5
const MAX_HTML_BYTES = 2 * 1024 * 1024 // 2 MB

const SENSITIVE_RESPONSE_HEADERS = new Set([
  "set-cookie",
  "authorization",
  "proxy-authorization",
  "cookie",
])

interface SEOCheckResult {
  url: string
  finalUrl: string
  redirected: boolean
  responseTime: number
  fileSize: number
  doctype: {
    valid: boolean
    message: string
  }
  charset: {
    valid: boolean
    text: string
    message: string
  }
  htmlLang: {
    valid: boolean
    text: string
    message: string
  }
  title: {
    valid: boolean
    message: string
    text?: string
    length?: number
  }
  description: {
    valid: boolean
    text: string
    length: number
    message: string
  }
  robotsTag: {
    valid: boolean
    message: string
  }
  viewportTag: {
    valid: boolean
    text: string
    message: string
  }
  ogTags: {
    valid: boolean
    count: number
    message: string
    text: string
  }
  twitterCardTags: {
    valid: boolean
    count: number
    message: string
    text: string
  }
  metaTags: {
    valid: boolean
    count: number
    tags: Record<string, string>
    message: string
  }
  h1Count: {
    valid: boolean
    count: number
    message: string
    texts: string[]
  }
  headingCounts: {
    valid: boolean
    count: number
    message: string
    counts: Record<string, number>
    titles: Record<string, string[]>
    text: string
  }
  wordCount: {
    valid: boolean
    count: number
    message: string
  }
  paragraphCount: {
    valid: boolean
    count: number
    message: string
  }
  imageAltTags: {
    valid: boolean
    count: number
    message: string
  }
  linkCounts: {
    valid: boolean
    counts: {
      internal: number
      external: number
      nofollowExternal: number
    }
    message: string
  }
  canonicalLink: {
    valid: boolean
    message: string
  }
  faviconLink: {
    valid: boolean
    message: string
  }
  appleTouchIcon: {
    valid: boolean
    message: string
  }
  frames: {
    valid: boolean
    count: number
    message: string
  }
  hreflangLinks: {
    valid: boolean
    message: string
  }
  relNextPrev: {
    valid: boolean
    message: string
  }
  structuredData: {
    valid: boolean
    message: string
  }
  httpsCheck: {
    valid: boolean
    message: string
  }
  resourceHttpsCheck: {
    valid: boolean
    report: {
      mixedContent: string[]
      count: number
    }
    message: string
  }
  responseHeaders: {
    valid: boolean
    message: string
    headers: Record<string, string>
  }
  wwwRedirect: {
    valid: boolean
    message: string
  }
  schemaMarkup: {
    valid: boolean
    count: number
    message: string
  }
  breadcrumbNavigation: {
    valid: boolean
    message: string
  }
  sitemapReference: {
    valid: boolean
    message: string
  }
  rssFeeds: {
    valid: boolean
    count: number
    message: string
  }
}

class PayloadTooLargeError extends Error {
  constructor() {
    super("Response body exceeds the 2 MB analysis limit")
    this.name = "PayloadTooLargeError"
  }
}

async function readBoundedText(
  response: Response,
  maxBytes: number
): Promise<{ html: string; byteLength: number }> {
  const contentLengthHeader = response.headers?.get("content-length")
  if (contentLengthHeader) {
    const declared = Number.parseInt(contentLengthHeader, 10)
    if (Number.isFinite(declared) && declared > maxBytes) {
      await response.body?.cancel().catch(() => {})
      throw new PayloadTooLargeError()
    }
  }

  if (response.body && typeof response.body.getReader === "function") {
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let total = 0
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (!value) continue
        total += value.byteLength
        if (total > maxBytes) {
          await reader.cancel().catch(() => {})
          throw new PayloadTooLargeError()
        }
        chunks.push(value)
      }
    } finally {
      reader.releaseLock()
    }
    const merged = new Uint8Array(total)
    let offset = 0
    for (const chunk of chunks) {
      merged.set(chunk, offset)
      offset += chunk.byteLength
    }
    return {
      html: new TextDecoder("utf-8", { fatal: false }).decode(merged),
      byteLength: total,
    }
  }

  const html = await response.text()
  const byteLength = Buffer.byteLength(html, "utf8")
  if (byteLength > maxBytes) {
    throw new PayloadTooLargeError()
  }
  return { html, byteLength }
}

async function fetchWithSafeRedirects(
  initialUrl: URL,
  signal: AbortSignal
): Promise<{ response: Response; finalUrl: string; redirected: boolean }> {
  let currentUrl = initialUrl
  let redirected = false

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await fetch(currentUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; DevKit-SEO-Checker/1.0)",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Accept-Encoding": "gzip, deflate",
      },
      redirect: "manual",
      signal,
    })

    const isRedirect =
      response.status >= 300 &&
      response.status < 400 &&
      Boolean(response.headers?.get("location"))

    if (!isRedirect) {
      const resolvedUrl = response.url || currentUrl.toString()
      return {
        response,
        finalUrl: resolvedUrl,
        redirected: redirected || resolvedUrl !== initialUrl.toString(),
      }
    }

    if (hop === MAX_REDIRECTS) {
      await response.body?.cancel().catch(() => {})
      throw new UnsafeUrlError("Too many redirects")
    }

    const location = response.headers.get("location")!
    await response.body?.cancel().catch(() => {})

    let nextRaw: string
    try {
      nextRaw = new URL(location, currentUrl).toString()
    } catch {
      throw new UnsafeUrlError("Invalid redirect target")
    }

    currentUrl = await assertPublicHttpUrl(nextRaw)
    redirected = true
  }

  throw new UnsafeUrlError("Too many redirects")
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 }
      )
    }

    const rawUrl =
      body && typeof body === "object" && "url" in body
        ? (body as { url?: unknown }).url
        : undefined

    if (typeof rawUrl !== "string" || !rawUrl.trim()) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    const url = rawUrl.trim()

    let validatedUrl: URL
    try {
      validatedUrl = await assertPublicHttpUrl(url)
    } catch (urlError) {
      return NextResponse.json(
        {
          error:
            urlError instanceof UnsafeUrlError
              ? urlError.message
              : "Invalid URL format",
        },
        { status: 400 }
      )
    }

    const startTime = Date.now()
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

    let response: Response
    let finalUrl: string
    let redirected: boolean
    let html: string
    let fileSize: number

    try {
      const fetched = await fetchWithSafeRedirects(
        validatedUrl,
        controller.signal
      )
      response = fetched.response
      finalUrl = fetched.finalUrl
      redirected = fetched.redirected

      const contentType = response.headers?.get("content-type")?.toLowerCase()
      if (
        contentType &&
        !contentType.includes("text/html") &&
        !contentType.includes("application/xhtml") &&
        !contentType.includes("text/plain") &&
        !contentType.includes("application/xml") &&
        !contentType.includes("text/xml")
      ) {
        await response.body?.cancel().catch(() => {})
        return NextResponse.json(
          { error: "URL did not return an HTML document" },
          { status: 415 }
        )
      }

      const bodyResult = await readBoundedText(response, MAX_HTML_BYTES)
      html = bodyResult.html
      fileSize = bodyResult.byteLength
    } catch (fetchError) {
      if (fetchError instanceof UnsafeUrlError) {
        return NextResponse.json(
          { error: fetchError.message },
          { status: 400 }
        )
      }
      if (fetchError instanceof PayloadTooLargeError) {
        return NextResponse.json(
          { error: fetchError.message },
          { status: 413 }
        )
      }
      if (fetchError instanceof Error) {
        if (fetchError.name === "AbortError") {
          return NextResponse.json(
            { error: "Request timeout - URL took too long to respond" },
            { status: 408 }
          )
        }
        if (fetchError.message.includes("fetch failed")) {
          return NextResponse.json(
            {
              error:
                "Network error - Unable to reach the URL. Please check if the URL is accessible and try again.",
            },
            { status: 500 }
          )
        }
      }

      return NextResponse.json(
        {
          error:
            "Failed to fetch URL. Please verify the address is publicly reachable.",
        },
        { status: 502 }
      )
    } finally {
      clearTimeout(timeoutId)
    }

    const responseTime = Date.now() - startTime

    // Parse HTML in JSDOM and always close window to release memory
    let dom: JSDOM
    try {
      dom = new JSDOM(html)
    } catch {
      return NextResponse.json(
        { error: "Failed to parse HTML content" },
        { status: 500 }
      )
    }

    try {
      const document = dom.window.document

      // Check doctype
      const doctype = document.doctype
      const doctypeValid = Boolean(
        doctype && doctype.name.toLowerCase() === "html"
      )
      const doctypeMessage = doctypeValid
        ? "HTML5 Doctype present - Excellent for SEO"
        : "Missing or invalid doctype - Search engines may have difficulty parsing the page"

      // Check charset
      const charsetMeta = document.querySelector("meta[charset]")
      const charsetValid = charsetMeta !== null
      const charsetText = charsetMeta?.getAttribute("charset") || "not found"
      const charsetMessage = charsetValid
        ? `${charsetText.toUpperCase()} charset declared - Proper encoding ensures correct text rendering`
        : "Missing charset declaration - May cause text encoding issues"

      // Check HTML lang attribute
      const htmlLang = document.documentElement.getAttribute("lang")
      const htmlLangValid = htmlLang !== null && htmlLang.trim() !== ""
      const htmlLangText = htmlLang || "not found"
      const htmlLangMessage = htmlLangValid
        ? `HTML lang attribute set to "${htmlLang}" - Helps search engines understand language`
        : "Missing HTML lang attribute - Important for international SEO and accessibility"

      // Check title
      const title = document.querySelector("title")
      const titleText = title?.textContent?.trim() || ""
      const titleValid = titleText.length > 0
      const titleLength = titleText.length
      const titleMessage = titleValid
        ? titleLength <= 60
          ? `Title tag found (${titleLength} chars) - Optimal length for search results`
          : `Title tag found (${titleLength} chars) - Consider shortening to 50-60 characters`
        : "Missing title tag or empty title - Critical for SEO and click-through rates"

      // Check description
      const descriptionMeta = document.querySelector('meta[name="description"]')
      const descriptionText = descriptionMeta?.getAttribute("content")?.trim() || ""
      const descriptionValid = descriptionText.length > 0
      const descriptionLength = descriptionText.length
      const descriptionMessage =
        descriptionLength > 0 && descriptionLength <= 160
          ? descriptionLength >= 120
            ? `Description length is optimal (${descriptionLength} chars) - Perfect for search snippets`
            : `Description length is good (${descriptionLength} chars) - Consider expanding to 120-160 chars`
          : descriptionLength === 0
            ? "Missing description meta tag - Important for search result snippets"
            : `Description too long (${descriptionLength} chars). Recommended: 120-160 characters for optimal display.`

      // Check robots tag
      const robotsMeta = document.querySelector('meta[name="robots"]')
      const robotsValid = true // Default behavior is index,follow
      const robotsMessage = robotsMeta
        ? `Robots meta tag found: "${robotsMeta.getAttribute("content")}" - Explicit crawling instructions set`
        : "No robots meta tag found (defaults to index,follow) - Consider adding for better control"

      // Check viewport tag
      const viewportMeta = document.querySelector('meta[name="viewport"]')
      const viewportValid = viewportMeta !== null
      const viewportText = viewportMeta?.getAttribute("content") || ""
      const viewportMessage = viewportValid
        ? `Responsive viewport meta tag found: "${viewportText}" - Essential for mobile SEO`
        : "Missing viewport meta tag - Critical for mobile responsiveness and SEO"

      // Check Open Graph tags
      const ogTags = document.querySelectorAll('meta[property^="og:"]')
      const ogTagsArray = Array.from(ogTags)
      const ogCount = ogTagsArray.length
      const essentialOgTags = [
        "og:title",
        "og:description",
        "og:image",
        "og:url",
      ]
      const missingOgTags = essentialOgTags.filter(
        (tag) => !ogTagsArray.some((og) => og.getAttribute("property") === tag)
      )
      const ogValid = missingOgTags.length === 0
      const ogMessage =
        missingOgTags.length > 0
          ? `Missing essential Open Graph tags: ${missingOgTags.join(", ")}. Found ${ogCount} total. Essential for social sharing.`
          : `Found ${ogCount} Open Graph tags (all essential tags present). Excellent for social media optimization.`
      const ogText = ogTagsArray
        .map(
          (tag) =>
            `<meta property="${tag.getAttribute("property")}" content="${tag.getAttribute("content")}">`
        )
        .join("\n")

      // Check Twitter Card tags
      const twitterTags = document.querySelectorAll('meta[name^="twitter:"]')
      const twitterTagsArray = Array.from(twitterTags)
      const twitterCount = twitterTagsArray.length
      const essentialTwitterTags = [
        "twitter:card",
        "twitter:title",
        "twitter:description",
        "twitter:image",
      ]
      const missingTwitterTags = essentialTwitterTags.filter(
        (tag) => !twitterTagsArray.some((tw) => tw.getAttribute("name") === tag)
      )
      const twitterValid = missingTwitterTags.length === 0
      const twitterMessage =
        missingTwitterTags.length > 0
          ? `Missing essential Twitter Card tags: ${missingTwitterTags.join(", ")}. Found ${twitterCount} total. Important for Twitter sharing appearance.`
          : `Found ${twitterCount} Twitter Card tags (4/4 essential tags for 'summary_large_image' card). Perfect for Twitter optimization.`
      const twitterText = twitterTagsArray
        .map(
          (tag) =>
            `<meta name="${tag.getAttribute("name")}" content="${tag.getAttribute("content")}">`
        )
        .join("\n")

      // Check other meta tags
      const otherMetaTags = document.querySelectorAll(
        'meta:not([name="description"]):not([name="robots"]):not([name="viewport"]):not([property^="og:"]):not([name^="twitter:"])'
      )
      const metaTagsCount = otherMetaTags.length
      const metaTagsValid = metaTagsCount > 0
      const metaTags: Record<string, string> = {}
      otherMetaTags.forEach((tag) => {
        const name =
          tag.getAttribute("name") || tag.getAttribute("property") || "unknown"
        const content = tag.getAttribute("content") || ""
        if (name && content) {
          metaTags[name] = content
        }
      })
      const metaTagsMessage = `Found ${metaTagsCount} additional meta tags`

      // Check headings
      const h1Tags = document.querySelectorAll("h1")
      const h1Count = h1Tags.length
      const h1Valid = h1Count === 1
      const h1Texts = Array.from(h1Tags)
        .map((h1) => h1.textContent?.trim() || "")
        .filter((text) => text)
      const h1Message =
        h1Count === 1
          ? "One H1 tag found - Perfect for SEO hierarchy"
          : h1Count === 0
            ? "No H1 tag found - Critical for SEO, add a main heading"
            : "Multiple H1 tags found (should be only one) - Can confuse search engines"

      const headingTags = document.querySelectorAll("h2, h3, h4, h5, h6")
      const headingCount = headingTags.length
      const headingCounts: Record<string, number> = {
        h2: 0,
        h3: 0,
        h4: 0,
        h5: 0,
        h6: 0,
      }
      const headingTitles: Record<string, string[]> = {
        h2: [],
        h3: [],
        h4: [],
        h5: [],
        h6: [],
      }

      headingTags.forEach((tag) => {
        const tagName = tag.tagName.toLowerCase()
        if (tagName in headingCounts) {
          headingCounts[tagName]++
          const text = tag.textContent?.trim() || ""
          if (text) {
            headingTitles[tagName].push(text)
          }
        }
      })

      const headingValid = headingCount > 0
      const headingMessage =
        headingCount > 0
          ? `Found ${headingCount} heading tags (H2-H6). Good content structure for SEO.`
          : "No heading tags found - Consider adding H2-H6 tags for better content organization and SEO."
      const headingText = Array.from(headingTags)
        .map((tag) => tag.outerHTML)
        .join("\n")

      // Check word count
      const bodyText = document.body?.textContent || ""
      const words = bodyText
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0)
      const wordCount = words.length
      const wordCountValid = wordCount > 300
      const wordCountMessage =
        wordCount > 300
          ? `Content has ${wordCount} words - Excellent for SEO (300+ words recommended)`
          : wordCount > 100
            ? `Content has ${wordCount} words - Good length, consider adding more content`
            : `Content has ${wordCount} words - Too short for SEO, aim for 300+ words`

      // Check paragraph count
      const paragraphs = document.querySelectorAll("p")
      const paragraphCount = paragraphs.length
      const paragraphValid = paragraphCount > 0
      const paragraphMessage =
        paragraphCount > 0
          ? `Page has ${paragraphCount} paragraphs - Good content structure`
          : "No paragraphs found - Consider adding paragraph content for better readability and SEO"

      // Check image alt tags
      const imagesAlt = document.querySelectorAll("img")
      const imagesWithAlt = Array.from(imagesAlt).filter((img) =>
        img.hasAttribute("alt")
      )
      const imageAltValid =
        imagesAlt.length === 0 || imagesWithAlt.length === imagesAlt.length
      const imageAltMessage =
        imagesAlt.length === 0
          ? "No images found on the page"
          : imagesWithAlt.length === imagesAlt.length
            ? `All ${imagesAlt.length} images have alt text - Excellent for accessibility and SEO`
            : `${imagesWithAlt.length}/${imagesAlt.length} images have alt text - Missing alt text can hurt SEO and accessibility`

      // Check links
      let finalHostname = ""
      try {
        finalHostname = new URL(finalUrl).hostname.toLowerCase()
      } catch {
        finalHostname = validatedUrl.hostname.toLowerCase()
      }

      const links = Array.from(document.querySelectorAll("a[href]"))
      let internalCount = 0
      let externalCount = 0
      let nofollowExternalCount = 0

      for (const link of links) {
        const href = (link.getAttribute("href") || "").trim()
        if (href === "" || href.startsWith("/") || href.startsWith("#")) {
          internalCount++
          continue
        }
        try {
          const parsed = new URL(href, finalUrl)
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            continue
          }
          if (parsed.hostname.toLowerCase() === finalHostname) {
            internalCount++
          } else {
            externalCount++
            if (link.getAttribute("rel")?.toLowerCase().includes("nofollow")) {
              nofollowExternalCount++
            }
          }
        } catch {
          // Ignore malformed href values
        }
      }

      const linkCountsValid = links.length > 0
      const linkCountsMessage =
        links.length > 0
          ? `Found ${links.length} links (${internalCount} internal, ${externalCount} external) - Good for site navigation and SEO`
          : "No links found - Consider adding internal links for better site structure and SEO"

      // Check canonical link
      const canonicalLink = document.querySelector('link[rel="canonical"]')
      const canonicalValid = canonicalLink !== null
      const canonicalMessage = canonicalValid
        ? `Canonical link found: "${canonicalLink.getAttribute("href")}" - Prevents duplicate content issues`
        : "Missing canonical link - Important for preventing duplicate content and SEO conflicts"

      // Check favicon
      const faviconLink = document.querySelector(
        'link[rel="icon"], link[rel="shortcut icon"]'
      )
      const faviconValid = faviconLink !== null
      const faviconMessage = faviconValid
        ? "Favicon link found"
        : "No favicon link found"

      // Check Apple Touch Icon
      const appleTouchIcon = document.querySelector(
        'link[rel="apple-touch-icon"]'
      )
      const appleTouchIconValid = appleTouchIcon !== null
      const appleTouchIconMessage = appleTouchIconValid
        ? "Apple Touch Icon found"
        : "No Apple Touch Icon found"

      // Check frames
      const frames = document.querySelectorAll("frame, frameset, iframe")
      const framesCount = frames.length
      const framesValid = framesCount === 0
      const framesMessage =
        framesCount === 0
          ? "No frames or framesets found"
          : `${framesCount} frames found`

      // Check hreflang
      const hreflangLinks = document.querySelectorAll(
        'link[rel="alternate"][hreflang]'
      )
      const hreflangValid = true
      const hreflangMessage =
        hreflangLinks.length > 0
          ? `${hreflangLinks.length} hreflang links found`
          : "No hreflang links found"

      // Check rel next/prev
      const relNextPrev = document.querySelectorAll(
        'link[rel="next"], link[rel="prev"]'
      )
      const relNextPrevValid = true
      const relNextPrevMessage =
        relNextPrev.length > 0
          ? `${relNextPrev.length} rel next/prev links found`
          : "No rel=next/prev links found"

      // Check structured data
      const structuredData = document.querySelectorAll(
        'script[type="application/ld+json"]'
      )
      const structuredDataValid = structuredData.length > 0
      const structuredDataMessage = structuredDataValid
        ? `${structuredData.length} structured data blocks found - Excellent for rich snippets and SEO`
        : "No structured data (JSON-LD) found - Consider adding structured data for better search result appearance"

      // Check HTTPS
      const httpsValid = finalUrl.startsWith("https://")
      const httpsMessage = httpsValid
        ? "HTTPS is enabled - Essential for security and SEO ranking"
        : "HTTPS is not enabled - Critical for security and can negatively impact SEO rankings"

      // Check mixed content
      const mixedContent: string[] = []
      const imagesMixed = document.querySelectorAll('img[src^="http://"]')
      const scripts = document.querySelectorAll('script[src^="http://"]')
      const stylesheets = document.querySelectorAll('link[href^="http://"]')

      imagesMixed.forEach((img) =>
        mixedContent.push(`Image: ${img.getAttribute("src")}`)
      )
      scripts.forEach((script) =>
        mixedContent.push(`Script: ${script.getAttribute("src")}`)
      )
      stylesheets.forEach((link) =>
        mixedContent.push(`Stylesheet: ${link.getAttribute("href")}`)
      )

      const resourceHttpsValid = mixedContent.length === 0
      const resourceHttpsMessage =
        mixedContent.length === 0
          ? "No mixed content detected - All resources use HTTPS, excellent for security"
          : `${mixedContent.length} mixed content items found - Security risk and can trigger browser warnings`

      // Check response headers (strip sensitive headers)
      const headerMap: Record<string, string> = {}
      response.headers.forEach((value, key) => {
        const lowerKey = key.toLowerCase()
        if (!SENSITIVE_RESPONSE_HEADERS.has(lowerKey)) {
          headerMap[lowerKey] = value
        }
      })

      const securityHeaders = [
        "content-security-policy",
        "x-content-type-options",
        "x-frame-options",
        "referrer-policy",
        "permissions-policy",
      ]

      const missingHeaders = securityHeaders.filter(
        (header) => !headerMap[header]
      )
      const headerValid = missingHeaders.length === 0
      const headerMessage =
        missingHeaders.length > 0
          ? `Missing ${missingHeaders.length} recommended security headers: ${missingHeaders.join(", ")}. These help with security and can improve SEO rankings.`
          : "All recommended security headers found - Excellent for security and SEO"

      // WWW redirect check
      const wwwValid = true
      const wwwMessage =
        "WWW redirect check requires implementation of navigation check"

      // Check for schema.org markup
      const schemaMarkup = document.querySelectorAll(
        '[itemtype*="schema.org"]'
      )
      const schemaValid = schemaMarkup.length > 0
      const schemaMessage = schemaValid
        ? `${schemaMarkup.length} schema.org markup elements found - Great for structured data`
        : "No schema.org markup found - Consider adding for better search understanding"

      // Check for breadcrumb navigation
      const breadcrumbs = document.querySelectorAll(
        '[class*="breadcrumb"], nav[aria-label*="breadcrumb"]'
      )
      const breadcrumbValid = breadcrumbs.length > 0
      const breadcrumbMessage = breadcrumbValid
        ? "Breadcrumb navigation found - Excellent for user experience and SEO"
        : "No breadcrumb navigation found - Consider adding for better site structure"

      // Check for sitemap reference
      const sitemapLink = document.querySelector('link[rel="sitemap"]')
      const sitemapValid = sitemapLink !== null
      const sitemapMessage = sitemapValid
        ? "Sitemap link found in robots.txt or HTML - Good for search engine discovery"
        : "No sitemap link found - Consider adding for better search engine crawling"

      // Check for RSS feeds
      const rssFeeds = document.querySelectorAll(
        'link[type="application/rss+xml"], link[type="application/atom+xml"]'
      )
      const rssValid = rssFeeds.length > 0
      const rssMessage = rssValid
        ? `${rssFeeds.length} RSS/Atom feeds found - Good for content distribution`
        : "No RSS/Atom feeds found - Consider adding for better content syndication"

      const result: SEOCheckResult = {
        url,
        finalUrl,
        redirected,
        responseTime,
        fileSize,
        doctype: { valid: doctypeValid, message: doctypeMessage },
        charset: {
          valid: charsetValid,
          text: charsetText,
          message: charsetMessage,
        },
        htmlLang: {
          valid: htmlLangValid,
          text: htmlLangText,
          message: htmlLangMessage,
        },
        title: {
          valid: titleValid,
          message: titleMessage,
          text: titleText,
          length: titleLength,
        },
        description: {
          valid: descriptionValid,
          text: descriptionText,
          length: descriptionLength,
          message: descriptionMessage,
        },
        robotsTag: { valid: robotsValid, message: robotsMessage },
        viewportTag: {
          valid: viewportValid,
          text: viewportText,
          message: viewportMessage,
        },
        ogTags: {
          valid: ogValid,
          count: ogCount,
          message: ogMessage,
          text: ogText,
        },
        twitterCardTags: {
          valid: twitterValid,
          count: twitterCount,
          message: twitterMessage,
          text: twitterText,
        },
        metaTags: {
          valid: metaTagsValid,
          count: metaTagsCount,
          tags: metaTags,
          message: metaTagsMessage,
        },
        h1Count: {
          valid: h1Valid,
          count: h1Count,
          message: h1Message,
          texts: h1Texts,
        },
        headingCounts: {
          valid: headingValid,
          count: headingCount,
          message: headingMessage,
          counts: headingCounts,
          titles: headingTitles,
          text: headingText,
        },
        wordCount: {
          valid: wordCountValid,
          count: wordCount,
          message: wordCountMessage,
        },
        paragraphCount: {
          valid: paragraphValid,
          count: paragraphCount,
          message: paragraphMessage,
        },
        imageAltTags: {
          valid: imageAltValid,
          count: imagesAlt.length,
          message: imageAltMessage,
        },
        linkCounts: {
          valid: linkCountsValid,
          counts: {
            internal: internalCount,
            external: externalCount,
            nofollowExternal: nofollowExternalCount,
          },
          message: linkCountsMessage,
        },
        canonicalLink: { valid: canonicalValid, message: canonicalMessage },
        faviconLink: { valid: faviconValid, message: faviconMessage },
        appleTouchIcon: {
          valid: appleTouchIconValid,
          message: appleTouchIconMessage,
        },
        frames: {
          valid: framesValid,
          count: framesCount,
          message: framesMessage,
        },
        hreflangLinks: { valid: hreflangValid, message: hreflangMessage },
        relNextPrev: { valid: relNextPrevValid, message: relNextPrevMessage },
        structuredData: {
          valid: structuredDataValid,
          message: structuredDataMessage,
        },
        httpsCheck: { valid: httpsValid, message: httpsMessage },
        resourceHttpsCheck: {
          valid: resourceHttpsValid,
          report: { mixedContent, count: mixedContent.length },
          message: resourceHttpsMessage,
        },
        responseHeaders: {
          valid: headerValid,
          message: headerMessage,
          headers: headerMap,
        },
        wwwRedirect: { valid: wwwValid, message: wwwMessage },
        schemaMarkup: {
          valid: schemaValid,
          count: schemaMarkup.length,
          message: schemaMessage,
        },
        breadcrumbNavigation: {
          valid: breadcrumbValid,
          message: breadcrumbMessage,
        },
        sitemapReference: { valid: sitemapValid, message: sitemapMessage },
        rssFeeds: {
          valid: rssValid,
          count: rssFeeds.length,
          message: rssMessage,
        },
      }

      return NextResponse.json(result)
    } finally {
      dom.window.close()
    }
  } catch (error) {
    console.error("SEO Checker error:", error)
    return NextResponse.json(
      { error: "Failed to analyze URL. Please check the URL and try again." },
      { status: 500 }
    )
  }
}

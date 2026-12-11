// @vitest-environment node
import { NextRequest } from "next/server"

import { POST } from "@/app/(routes)/api/seo-checker/route"

const { lookupMock } = vi.hoisted(() => ({
  lookupMock: vi.fn(),
}))

vi.mock("node:dns/promises", () => ({
  lookup: lookupMock,
  default: { lookup: lookupMock },
}))

function makeRequest(body: unknown) {
  return new NextRequest("http://localhost:3000/api/seo-checker", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  })
}

describe("POST /api/seo-checker", () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    lookupMock.mockReset()
    lookupMock.mockResolvedValue([{ address: "93.184.216.34", family: 4 }])
  })

  afterEach(() => {
    global.fetch = originalFetch
    vi.restoreAllMocks()
  })

  test("returns 400 when URL is missing or invalid", async () => {
    const missing = await POST(makeRequest({}))
    expect(missing.status).toBe(400)
    expect(await missing.json()).toEqual({ error: "URL is required" })

    const invalid = await POST(makeRequest({ url: "not-a-valid-url" }))
    expect(invalid.status).toBe(400)
    const invalidJson = await invalid.json()
    expect(invalidJson.error).toContain("Invalid URL format")
  })

  test("blocks SSRF targets: localhost, metadata IPs, private DNS, non-http, and unsafe redirects", async () => {
    const fetchSpy = vi.fn()
    global.fetch = fetchSpy

    const blockedUrls = [
      "http://127.0.0.1/",
      "http://localhost/",
      "http://localhost:3000/",
      "http://169.254.169.254/latest/meta-data/",
      "http://172.16.0.1/",
      "http://192.168.1.1/",
      "http://10.0.0.1/admin",
      "http://[::1]/",
      "http://[::ffff:127.0.0.1]/",
      "http://[::ffff:169.254.169.254]/",
      "file:///etc/passwd",
      "https://user:pass@example.com/",
      "https://example.com:6379/",
    ]

    for (const url of blockedUrls) {
      const res = await POST(makeRequest({ url }))
      expect(res.status).toBe(400)
    }
    expect(fetchSpy).not.toHaveBeenCalled()

    // DNS resolving to private IP
    lookupMock.mockResolvedValueOnce([{ address: "192.168.1.5", family: 4 }])
    const dnsPrivate = await POST(
      makeRequest({ url: "https://internal.example.com/" })
    )
    expect(dnsPrivate.status).toBe(400)
    expect(fetchSpy).not.toHaveBeenCalled()

    // Redirect to metadata IP must be blocked before fetching second hop
    lookupMock.mockResolvedValueOnce([{ address: "93.184.216.34", family: 4 }])
    fetchSpy.mockResolvedValueOnce({
      status: 302,
      headers: new Headers({
        location: "http://169.254.169.254/latest/meta-data/",
      }),
    } as Response)
    const redir = await POST(
      makeRequest({ url: "https://public.example.com/" })
    )
    expect(redir.status).toBe(400)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  test("rejects oversized HTML payloads with 413", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      url: "https://devkit.test/",
      headers: new Headers({
        "content-type": "text/html; charset=utf-8",
        "content-length": String(3 * 1024 * 1024),
      }),
      text: async () => "<html></html>",
    } as Response)

    const res = await POST(makeRequest({ url: "https://devkit.test/" }))
    expect(res.status).toBe(413)
  })

  test("analyzes full HTML document, computes SEO checks, and strips sensitive headers", async () => {
    const sampleHtml = `<!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>DevKit Workbench - Local Browser Tools</title>
          <meta name="description" content="A fast local-first workbench for regex testing, JSON formatting, JWT inspection, encoding, CSS layout tools, and data conversion in your browser." />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="robots" content="index, follow" />
          <meta property="og:title" content="DevKit" />
          <meta property="og:description" content="Local tools" />
          <meta property="og:image" content="https://devkit.test/og.png" />
          <meta property="og:url" content="https://devkit.test/" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content="DevKit" />
          <meta name="twitter:description" content="Local tools" />
          <meta name="twitter:image" content="https://devkit.test/og.png" />
          <link rel="canonical" href="https://devkit.test/" />
          <link rel="icon" href="/favicon.ico" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite"}</script>
        </head>
        <body>
          <main itemscope itemtype="https://schema.org/WebPage">
            <h1>DevKit Developer Tools</h1>
          <h2>Featured Utilities</h2>
          <p>Run regex tests and format JSON directly in your browser without server uploads.</p>
          <img src="https://devkit.test/hero.webp" alt="Workbench photo" />
          <img src="https://devkit.test/missing-alt.png" />
          <a href="/tools">Tools</a>
          <a href="https://github.com/kiron0/devkit" rel="nofollow">GitHub</a>
          </main>
        </body>
      </html>`

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      url: "https://devkit.test/",
      headers: new Headers({
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=3600",
        "set-cookie": "session=secret; HttpOnly",
      }),
      text: async () => sampleHtml,
    } as Response)

    const res = await POST(makeRequest({ url: "https://devkit.test/" }))
    expect(res.status).toBe(200)

    const data = await res.json()
    expect(data.doctype.valid).toBe(true)
    expect(data.charset.valid).toBe(true)
    expect(data.htmlLang.valid).toBe(true)
    expect(data.htmlLang.text).toBe("en")
    expect(data.title.valid).toBe(true)
    expect(data.title.text).toBe("DevKit Workbench - Local Browser Tools")
    expect(data.description.valid).toBe(true)
    expect(data.ogTags.valid).toBe(true)
    expect(data.ogTags.count).toBe(4)
    expect(data.twitterCardTags.valid).toBe(true)
    expect(data.h1Count.valid).toBe(true)
    expect(data.h1Count.count).toBe(1)
    expect(data.imageAltTags.valid).toBe(false)
    expect(data.imageAltTags.count).toBe(2)
    expect(data.linkCounts.counts.internal).toBeGreaterThanOrEqual(1)
    expect(data.linkCounts.counts.external).toBeGreaterThanOrEqual(1)
    expect(data.canonicalLink.valid).toBe(true)
    expect(data.faviconLink.valid).toBe(true)
    expect(data.httpsCheck.valid).toBe(true)
    expect(data.structuredData.valid).toBe(true)
    expect(data.schemaMarkup.valid).toBe(true)
    expect(data.responseHeaders.headers["set-cookie"]).toBeUndefined()
  })

  test("returns 500 when fetch fails with network error", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("fetch failed"))

    const res = await POST(makeRequest({ url: "https://unreachable.test" }))
    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toContain("Network error")
  })
})

import { NextRequest } from "next/server"

import { POST } from "@/app/(routes)/api/seo-checker/route"

function makeRequest(body: unknown) {
  return new NextRequest("http://localhost:3000/api/seo-checker", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  })
}

describe("POST /api/seo-checker", () => {
  const originalFetch = global.fetch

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

  test("analyzes full HTML document and computes SEO checks", async () => {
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
      url: "https://devkit.test/",
      headers: new Headers({
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=3600",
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
  })

  test("returns 500 when fetch fails with network error", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("fetch failed"))

    const res = await POST(makeRequest({ url: "https://unreachable.test" }))
    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toContain("Network error")
  })
})

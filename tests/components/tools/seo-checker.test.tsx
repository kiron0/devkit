import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import axios from "axios"

import { SEOChecker } from "@/components/tools/seo-checker"

vi.mock("axios", () => ({
  default: {
    post: vi.fn(),
  },
}))

const MOCK_SEO_RESPONSE = {
  url: "https://example.com",
  finalUrl: "https://example.com",
  redirected: false,
  responseTime: 320,
  fileSize: 4096,
  doctype: { valid: true, message: "HTML5 doctype present" },
  charset: { valid: true, text: "UTF-8", message: "UTF-8 charset configured" },
  htmlLang: { valid: true, text: "en", message: "Language set to en" },
  title: {
    valid: true,
    text: "Example Domain",
    length: 14,
    message: "Title tag present",
  },
  description: {
    valid: true,
    text: "Example meta description",
    length: 24,
    message: "Meta description present",
  },
  robotsTag: { valid: true, message: "Indexable" },
  viewportTag: {
    valid: true,
    text: "width=device-width",
    message: "Mobile ready",
  },
  ogTags: { valid: true, count: 3, message: "OG tags found", text: "" },
  twitterCardTags: {
    valid: true,
    count: 2,
    message: "Twitter tags found",
    text: "",
  },
  metaTags: { valid: true, count: 5, tags: {}, message: "Meta tags valid" },
  h1Count: { valid: true, count: 1, message: "1 H1 tag", texts: ["Example"] },
  headingCounts: {
    valid: true,
    count: 2,
    message: "Headings structured",
    counts: { h1: 1, h2: 1 },
    titles: { h1: ["Example"], h2: ["Section"] },
    text: "H1, H2",
  },
  wordCount: { valid: true, count: 240, message: "240 words" },
  paragraphCount: { valid: true, count: 4, message: "4 paragraphs" },
  imageAltTags: { valid: true, count: 0, message: "All images have alt" },
  linkCounts: {
    valid: true,
    counts: { internal: 3, external: 1, nofollowExternal: 0 },
    message: "Links OK",
  },
  canonicalLink: { valid: true, message: "Canonical present" },
  faviconLink: { valid: true, message: "Favicon present" },
  appleTouchIcon: { valid: true, message: "Apple icon present" },
  frames: { valid: true, count: 0, message: "No frames" },
  hreflangLinks: { valid: true, message: "Hreflang configured" },
  relNextPrev: { valid: true, message: "Pagination OK" },
  structuredData: { valid: true, message: "JSON-LD present" },
  httpsCheck: { valid: true, message: "HTTPS enabled" },
  resourceHttpsCheck: {
    valid: true,
    report: { mixedContent: [], count: 0 },
    message: "No mixed content",
  },
  responseHeaders: { valid: true, message: "Headers OK", headers: {} },
  wwwRedirect: { valid: true, message: "WWW redirect OK" },
  schemaMarkup: { valid: true, count: 1, message: "Schema present" },
  breadcrumbNavigation: { valid: true, message: "Breadcrumbs present" },
  sitemapReference: { valid: true, message: "Sitemap found" },
  rssFeeds: { valid: true, count: 1, message: "RSS feed found" },
}

describe("SEOChecker", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test("submits URL to /api/seo-checker and renders SEO score breakdown", async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({
      status: 200,
      statusText: "OK",
      data: MOCK_SEO_RESPONSE,
    })

    const { container } = render(<SEOChecker />)

    const input = screen.getByPlaceholderText("https://example.com")
    fireEvent.change(input, { target: { value: "https://example.com" } })
    fireEvent.submit(container.querySelector("form")!)

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith("/api/seo-checker", {
        url: "https://example.com",
      })
      expect(screen.getAllByText("Quick Overview").length).toBeGreaterThan(0)
      expect(screen.getAllByText("320ms").length).toBeGreaterThan(0)
      expect(screen.getAllByText("240").length).toBeGreaterThan(0)
    })
  })
})

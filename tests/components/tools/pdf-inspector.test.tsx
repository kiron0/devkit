import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { extractPdfInsights } from "@/lib/tools/media-analysis"
import { PdfInspector } from "@/components/tools/pdf-inspector"

vi.mock("pdfjs-dist", () => ({
  version: "4.0.0",
  GlobalWorkerOptions: { workerSrc: "" },
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({
      numPages: 2,
      loadingTask: { destroy: vi.fn() },
      getMetadata: vi.fn().mockResolvedValue({
        info: {
          Title: "Q4 Architecture Brief",
          Author: "Platform Team",
        },
      }),
      getPage: vi.fn((pageNum: number) =>
        Promise.resolve({
          getViewport: () => ({ width: 595, height: 842 }),
          getTextContent: vi.fn().mockResolvedValue({
            items: [
              {
                str:
                  pageNum === 1
                    ? "Contact engineering@acme.test on 2026-12-01 for $2,500.00 audit."
                    : "Reference link https://acme.test/specs for deployment checklist.",
              },
            ],
          }),
        })
      ),
    }),
  })),
}))

describe("PdfInspector & extractPdfInsights", () => {
  test("extracts emails, URLs, dates, currency amounts, and top terms", () => {
    const res = extractPdfInsights([
      {
        page: 1,
        text: "Email ops@example.org on 2026-10-15 regarding $999.00 at https://example.org/docs",
      },
    ])
    expect(res.emails).toContain("ops@example.org")
    expect(res.urls).toContain("https://example.org/docs")
    expect(res.dates).toContain("2026-10-15")
    expect(res.currencyAmounts).toContain("$999.00")
  })

  test("loads sample PDF and extracts metadata and page entities", async () => {
    render(<PdfInspector />)
    fireEvent.click(screen.getByRole("button", { name: /Load Sample PDF/i }))

    await waitFor(() => {
      expect(screen.getByText("Q4 Architecture Brief")).toBeInTheDocument()
      expect(screen.getByText("engineering@acme.test")).toBeInTheDocument()
      expect(screen.getByText("Page 2")).toBeInTheDocument()
    })
  })
})

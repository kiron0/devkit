import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { parsePageRanges } from "@/lib/tools/finance-math"
import { PdfSplitter } from "@/components/tools/pdf-splitter"

vi.mock("pdfjs-dist", () => ({
  version: "4.0.0",
  GlobalWorkerOptions: { workerSrc: "" },
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({
      numPages: 4,
      loadingTask: { destroy: vi.fn() },
    }),
  })),
}))

describe("PdfSplitter & parsePageRanges", () => {
  test("parses ranges and single pages cleanly", () => {
    expect(parsePageRanges("1-3, 5, 8-7", 10)).toEqual([1, 2, 3, 5, 7, 8])
    expect(parsePageRanges("0, 99", 4)).toEqual([])
  })

  test("loads sample PDF and lists selectable page badges", async () => {
    render(<PdfSplitter />)
    fireEvent.click(screen.getByRole("button", { name: /Load Sample/i }))

    await waitFor(() => {
      expect(screen.getByText("Page 1")).toBeInTheDocument()
      expect(screen.getByText("Page 4")).toBeInTheDocument()
    })
  })
})

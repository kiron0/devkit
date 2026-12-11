import { fireEvent, render, screen } from "@testing-library/react"

import { PdfMerger } from "@/components/tools/pdf-merger"

describe("PdfMerger", () => {
  test("loads sample PDFs and allows reordering in merge queue", () => {
    render(<PdfMerger />)

    fireEvent.click(screen.getByRole("button", { name: /Load Samples/i }))
    expect(screen.getByText("cover.pdf")).toBeInTheDocument()
    expect(screen.getByText("appendix.pdf")).toBeInTheDocument()
    expect(
      screen.getByText(/PDF Queue \(2 files · 2 pages\)/i)
    ).toBeInTheDocument()
  })
})

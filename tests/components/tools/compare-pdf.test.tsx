import { fireEvent, render, screen } from "@testing-library/react"

import {
  buildSamplePdfBytes,
  extractRawPdfText,
} from "@/lib/tools/pdf-ai-tools"
import { ComparePdf } from "@/components/tools/compare-pdf"

describe("ComparePdf", () => {
  test("extracts literal text from PDF streams and computes accurate line-by-line revision diffs", () => {
    const sampleBytes = buildSamplePdfBytes(["Clause One (A)", "Clause Two"])
    expect(extractRawPdfText(sampleBytes)).toBe("Clause One (A) Clause Two")

    const { container } = render(<ComparePdf />)
    fireEvent.click(
      screen.getByRole("button", { name: /Load Sample Revision/i })
    )

    expect(container.querySelectorAll('[data-diff-type="added"]').length).toBe(
      4
    )
    expect(
      container.querySelectorAll('[data-diff-type="removed"]').length
    ).toBe(3)
    expect(screen.getByTestId("pdf-sim")).toHaveTextContent("20% Similar")
  })
})

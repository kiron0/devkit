import { fireEvent, render, screen } from "@testing-library/react"

import { analyzeHeadline } from "@/lib/tools/writing-analysis"
import { HeadlineAnalyzer } from "@/components/tools/headline-analyzer"

describe("HeadlineAnalyzer & analyzeHeadline", () => {
  test("detects SERP truncation for overly long titles", () => {
    const longTitle =
      "A Very Long Comprehensive Enterprise Guide That Exceeds Standard Search Engine Pixel Widths Easily"
    const res = analyzeHeadline(longTitle)
    expect(res.serpTruncated).toBe(true)
    expect(res.serpPixelWidth).toBeGreaterThan(600)
  })

  test("updates headline score live on input change", () => {
    render(<HeadlineAnalyzer />)
    expect(screen.getByTestId("headline-score")).toBeInTheDocument()

    const input = screen.getByLabelText("Headline Input") as HTMLInputElement
    fireEvent.change(input, {
      target: { value: "5 Proven Ways to Build Fast Web Apps Today" },
    })
    expect(
      screen.getAllByText(/List \/ Numbered/).length
    ).toBeGreaterThanOrEqual(1)
  })
})

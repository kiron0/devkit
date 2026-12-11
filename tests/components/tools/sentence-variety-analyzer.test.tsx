import { fireEvent, render, screen } from "@testing-library/react"

import { analyzeSentenceVariety } from "@/lib/tools/writing-analysis"
import { SentenceVarietyAnalyzer } from "@/components/tools/sentence-variety-analyzer"

describe("SentenceVarietyAnalyzer & analyzeSentenceVariety", () => {
  test("calculates stdDev and transition coverage", () => {
    const report = analyzeSentenceVariety(
      "Act fast. However, always verify edge cases across production deployments before shipping updates."
    )
    expect(report.buckets.short).toBe(1)
    expect(report.buckets.medium).toBe(1)
    expect(report.stdDevWords).toBeGreaterThan(0)
    expect(
      report.transitionsFound.find((t) => t.group === "Contrast")?.count
    ).toBe(1)
  })

  test("renders sentence rhythm SVG chart and metrics", () => {
    render(<SentenceVarietyAnalyzer />)
    expect(
      screen.getByLabelText("Sentence length rhythm chart")
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Uniform Sentences" }))
    expect(screen.getByTestId("variety-stddev")).toBeInTheDocument()
  })
})

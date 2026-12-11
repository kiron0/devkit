import { fireEvent, render, screen } from "@testing-library/react"

import { analyzeKeywordDensity } from "@/lib/tools/writing-analysis"
import { KeywordDensity } from "@/components/tools/keyword-density"

describe("KeywordDensity & analyzeKeywordDensity", () => {
  test("computes n-grams and target keyword density", () => {
    const report = analyzeKeywordDensity(
      "Next.js tools run fast. Next.js tools help teams ship code.",
      { excludeStopwords: true, targetKeyword: "tools" }
    )
    expect(report.targetCheck?.count).toBe(2)
    expect(report.bigrams.some((b) => b.phrase.includes("next"))).toBe(true)
  })

  test("switches between 1-gram, 2-gram, and 3-gram tabs", () => {
    render(<KeywordDensity />)
    expect(screen.getByText(/Over-optimized/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "2-gram" }))
    expect(screen.getByText("developer tools")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "3-gram" }))
    expect(
      screen.getByText("client-side developer tools")
    ).toBeInTheDocument()
  })
})

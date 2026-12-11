import { fireEvent, render, screen } from "@testing-library/react"

import { analyzeTextStylometry } from "@/lib/tools/writing-analysis"
import { TextStylometryAnalyzer } from "@/components/tools/text-stylometry-analyzer"

describe("TextStylometryAnalyzer & analyzeTextStylometry", () => {
  test("measures burstiness, TTR, and boilerplate phrases", () => {
    const formal = analyzeTextStylometry(
      "In conclusion, it is worth noting that distributed observability plays a pivotal role. Furthermore, systematic instrumentation ensures resilience."
    )
    const bursty = analyzeTextStylometry(
      "Wait! That fix actually solved the memory leak in production after three long debugging sessions."
    )
    expect(formal.boilerplateHits.length).toBeGreaterThanOrEqual(2)
    expect(formal.formalityScore).toBeGreaterThan(bursty.formalityScore)
  })

  test("renders tone profile and updates on sample change", () => {
    render(<TextStylometryAnalyzer />)
    expect(screen.getByTestId("tone-badge").textContent).toBe(
      "Formal / Analytical"
    )

    fireEvent.click(screen.getByRole("button", { name: "Personal / Bursty" }))
    expect(screen.getByTestId("tone-badge").textContent).toBe("Conversational")
  })
})

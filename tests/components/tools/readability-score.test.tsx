import { fireEvent, render, screen } from "@testing-library/react"

import {
  analyzeReadability,
  countSyllables,
} from "@/lib/tools/writing-analysis"
import { ReadabilityScore } from "@/components/tools/readability-score"

describe("ReadabilityScore & analyzeReadability", () => {
  test("counts syllables accurately for common patterns", () => {
    expect(countSyllables("cat")).toBe(1)
    expect(countSyllables("simple")).toBe(2)
    expect(countSyllables("documentation")).toBe(5)
  })

  test("scores plain vs complex prose", () => {
    const plain = analyzeReadability("Short words help every reader.")
    const dense = analyzeReadability(
      "Notwithstanding architectural sophistication, distributed consensus protocols encounter asynchronous synchronization bottlenecks."
    )
    expect(plain.fleschReadingEase).toBeGreaterThan(dense.fleschReadingEase)
    expect(dense.averageGradeLevel).toBeGreaterThan(plain.averageGradeLevel)
  })

  test("renders and updates CEFR & grade badges", () => {
    render(<ReadabilityScore />)
    expect(screen.getByTestId("cefr-badge")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Academic / Dense" }))
    expect(screen.getByTestId("cefr-badge").textContent).toMatch(/C1|C2/)
  })
})

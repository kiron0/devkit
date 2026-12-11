import { fireEvent, render, screen } from "@testing-library/react"

import { analyzeTextAccessibility } from "@/lib/tools/writing-analysis"
import { TextAccessibilityChecker } from "@/components/tools/text-accessibility-checker"

describe("TextAccessibilityChecker & analyzeTextAccessibility", () => {
  test("flags ambiguous CTAs, unexpanded acronyms, ALL-CAPS, and emoji runs", () => {
    const res = analyzeTextAccessibility(
      "PLEASE CLICK HERE for SLA status 🚀🚀🚀"
    )
    expect(res.issues.some((i) => i.category === "Ambiguous CTA")).toBe(true)
    expect(res.issues.some((i) => i.category === "Unexpanded Acronym")).toBe(
      true
    )
    expect(res.issues.some((i) => i.category === "ALL CAPS")).toBe(true)
    expect(res.issues.some((i) => i.category === "Screen Reader Symbols")).toBe(
      true
    )
  })

  test("renders score badge and reacts to clean copy preset", () => {
    render(<TextAccessibilityChecker />)
    expect(screen.getByTestId("a11y-score")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Accessible Copy" }))
    expect(screen.getByTestId("a11y-score").textContent).toBe("Score: 100/100")
  })
})

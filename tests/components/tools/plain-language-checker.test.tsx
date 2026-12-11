import { fireEvent, render, screen } from "@testing-library/react"

import {
  analyzePlainLanguage,
  applyPlainLanguageFixes,
} from "@/lib/tools/writing-analysis"
import { PlainLanguageChecker } from "@/components/tools/plain-language-checker"

describe("PlainLanguageChecker & analyzePlainLanguage", () => {
  test("detects buzzwords, redundancies, and nominalizations and simplifies them", () => {
    const sample =
      "We will utilize this free gift in order to do advance planning."
    const report = analyzePlainLanguage(sample)
    expect(report.issues.length).toBeGreaterThanOrEqual(3)

    const cleaned = applyPlainLanguageFixes(sample, report.issues)
    expect(cleaned).toBe("We will use this gift to do planning.")
  })

  test("applies Simplify All fixes inside the component", () => {
    render(<PlainLanguageChecker />)
    fireEvent.click(screen.getByRole("button", { name: /Simplify All/i }))

    const textarea = screen.getByLabelText(
      "Plain Language Text Input"
    ) as HTMLTextAreaElement
    expect(textarea.value).not.toContain("utilize")
    expect(textarea.value).toContain("use")
  })
})

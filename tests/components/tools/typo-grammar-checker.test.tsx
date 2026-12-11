import { fireEvent, render, screen } from "@testing-library/react"

import {
  autoFixTypos,
  checkTyposAndConsistency,
} from "@/lib/tools/writing-analysis"
import { TypoGrammarChecker } from "@/components/tools/typo-grammar-checker"

describe("TypoGrammarChecker & checkTyposAndConsistency", () => {
  test("detects typos, mixed locales, article errors, and unclosed brackets", () => {
    const report = checkTyposAndConsistency(
      "Teh color looks like an user favourite (open bracket"
    )
    expect(report.mixedLocale).toBe(true)
    expect(report.issues.some((i) => i.kind === "Typo")).toBe(true)
    expect(report.issues.some((i) => i.kind === "Article")).toBe(true)
    expect(report.issues.some((i) => i.kind === "Bracket")).toBe(true)
    expect(autoFixTypos("Teh  test test.")).toBe("The test.")
  })

  test("auto-fixes typos inside UI", () => {
    render(<TypoGrammarChecker />)
    fireEvent.click(
      screen.getByRole("button", { name: /Auto-Fix Typos & Spacing/i })
    )
    const textarea = screen.getByLabelText(
      "Typo Proofreader Input"
    ) as HTMLTextAreaElement
    expect(textarea.value).toContain("The color palette looks receive ready")
  })
})

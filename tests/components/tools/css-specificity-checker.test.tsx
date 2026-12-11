import { fireEvent, render, screen } from "@testing-library/react"

import { calculateCssSpecificity } from "@/lib/tools/dev-tools"
import { CssSpecificityChecker } from "@/components/tools/css-specificity-checker"

describe("CssSpecificityChecker", () => {
  test("computes CSS Selectors Level 4 weights including :where() zero-weight and ranks highest first", () => {
    render(<CssSpecificityChecker />)

    expect(screen.getByTestId("spec-row-0")).toHaveTextContent(
      "#nav .menu > li.active a:hover"
    )
    expect(screen.getByTestId("spec-row-0")).toHaveTextContent("(1, 3, 2)")

    // :where(#nav) adds 0 to specificity, leaving only .btn.primary -> (0, 2, 0)
    expect(calculateCssSpecificity(":where(#nav) .btn.primary").tuple).toBe(
      "(0, 2, 0)"
    )
    expect(calculateCssSpecificity(":is(#a, .b.c) span").tuple).toBe(
      "(1, 0, 1)"
    )

    fireEvent.change(screen.getByLabelText("CSS Selectors Input"), {
      target: { value: "div\n#hero.banner" },
    })
    expect(screen.getByTestId("spec-row-0")).toHaveTextContent("(1, 1, 0)")
    expect(screen.getByTestId("spec-row-1")).toHaveTextContent("(0, 0, 1)")
  })
})

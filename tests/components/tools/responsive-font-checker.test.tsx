import { fireEvent, render, screen } from "@testing-library/react"

import { ResponsiveFontChecker } from "@/components/tools/responsive-font-checker"

describe("ResponsiveFontChecker", () => {
  test("evaluates CSS clamp() across breakpoints and flags small readability sizes", () => {
    render(<ResponsiveFontChecker />)

    // clamp(1rem, 2.5vw + 0.5rem, 2.25rem) at 320px = 16px, at 1440px = 36px
    expect(screen.getByTestId("bp-320")).toHaveTextContent("16px · 1rem")
    expect(screen.getByTestId("bp-1440")).toHaveTextContent("36px · 2.25rem")
    expect(screen.getByText("Fluid Scaling")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Font Size CSS"), {
      target: { value: "10px" },
    })
    expect(screen.getByText("Fixed Size")).toBeInTheDocument()
    expect(
      screen.getAllByText(/Below 12px readability threshold/i).length
    ).toBeGreaterThan(0)
  })
})

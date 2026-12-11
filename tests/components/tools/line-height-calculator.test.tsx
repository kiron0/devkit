import { fireEvent, render, screen } from "@testing-library/react"

import { LineHeightCalculator } from "@/components/tools/line-height-calculator"

describe("LineHeightCalculator", () => {
  test("calculates optimal line-height ratio, px/rem outputs, and WCAG guidance", () => {
    const { container } = render(<LineHeightCalculator />)

    expect(screen.getByText(/WCAG Body Pass/i)).toBeInTheDocument()

    const fontInput = screen.getByLabelText("Font Size (px)")
    fireEvent.change(fontInput, { target: { value: "36" } })

    expect(screen.getByText(/Heading \/ Tighten/i)).toBeInTheDocument()
    const cssText = container.querySelector("pre")?.textContent ?? ""
    expect(cssText).toContain("font-size: 36px;")
    expect(cssText).toContain("line-height:")
  })
})

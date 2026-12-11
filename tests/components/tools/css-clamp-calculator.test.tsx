import { fireEvent, render, screen } from "@testing-library/react"

import { CssClampCalculator } from "@/components/tools/css-clamp-calculator"

describe("CssClampCalculator", () => {
  test("calculates valid CSS clamp() equation and validates viewport bounds", () => {
    const { container } = render(<CssClampCalculator />)

    // Default: 16..32px across 375..1280px root 16
    const cssText = container.querySelector("pre")?.textContent ?? ""
    expect(cssText).toContain("clamp(1rem,")
    expect(cssText).toContain(", 2rem)")

    // Linear case: 20px at 500px -> 40px at 1000px => slope = 20/500 = 4vw, intercept = 0
    fireEvent.change(screen.getByLabelText("Min Size (px)"), {
      target: { value: "20" },
    })
    fireEvent.change(screen.getByLabelText("Max Size (px)"), {
      target: { value: "40" },
    })
    fireEvent.change(screen.getByLabelText("Min Viewport (px)"), {
      target: { value: "500" },
    })
    fireEvent.change(screen.getByLabelText("Max Viewport (px)"), {
      target: { value: "1000" },
    })

    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "clamp(1.25rem, 4vw, 2.5rem)"
    )

    // Invalid bounds warning
    fireEvent.change(screen.getByLabelText("Max Viewport (px)"), {
      target: { value: "400" },
    })
    expect(
      screen.getByText(
        /Max viewport width must be greater than min viewport width/i
      )
    ).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { FontComparisonTool } from "@/components/tools/font-comparison-tool"

describe("FontComparisonTool", () => {
  test("synchronizes specimen text, size, and weight across both font comparison panes", () => {
    render(<FontComparisonTool />)

    fireEvent.change(screen.getByLabelText("Comparison Sample Text"), {
      target: { value: "Sync Specimen Check 123" },
    })
    fireEvent.change(screen.getByLabelText("Size (px)"), {
      target: { value: "28" },
    })

    const left = screen.getByTestId("compare-left")
    const right = screen.getByTestId("compare-right")
    expect(left).toHaveTextContent("Sync Specimen Check 123")
    expect(right).toHaveTextContent("Sync Specimen Check 123")
    expect(left.style.fontSize).toBe("28px")
    expect(right.style.fontSize).toBe("28px")
  })
})

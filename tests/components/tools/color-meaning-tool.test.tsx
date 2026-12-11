import { fireEvent, render, screen } from "@testing-library/react"

import { ColorMeaningTool } from "@/components/tools/color-meaning-tool"

describe("ColorMeaningTool", () => {
  test("classifies hue family, traits, and optimal foreground text contrast", () => {
    render(<ColorMeaningTool />)

    expect(screen.getByTestId("color-family")).toHaveTextContent(
      "Green / Emerald"
    )

    fireEvent.change(screen.getByLabelText("HEX Color"), {
      target: { value: "#fef08a" },
    })
    expect(screen.getByTestId("color-family")).toHaveTextContent(
      "Yellow / Gold"
    )
    expect(screen.getByText(/Best Text Contrast: #000000/i)).toBeInTheDocument()
  })
})

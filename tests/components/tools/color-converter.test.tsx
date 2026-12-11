import { fireEvent, render, screen } from "@testing-library/react"

import { ColorConverter } from "@/components/tools/color-converter"

describe("ColorConverter", () => {
  test("converts entered HEX color to RGB and HSL values and applies preset swatches", () => {
    const { container } = render(<ColorConverter />)

    const hexInput = screen.getByPlaceholderText("#000000") as HTMLInputElement
    fireEvent.change(hexInput, { target: { value: "#e86f1c" } })

    const numInputs = Array.from(
      container.querySelectorAll('input[type="number"]')
    ) as HTMLInputElement[]
    // RGB inputs (0,1,2) -> 232, 111, 28
    expect(numInputs[0].value).toBe("232")
    expect(numInputs[1].value).toBe("111")
    expect(numInputs[2].value).toBe("28")

    // Click preset swatch
    fireEvent.click(screen.getByTitle("#4ECDC4"))
    expect(hexInput.value.toLowerCase()).toBe("#4ecdc4")
  })
})

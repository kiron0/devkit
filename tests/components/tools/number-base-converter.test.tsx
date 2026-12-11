import { fireEvent, render, screen } from "@testing-library/react"

import { NumberBaseConverter } from "@/components/tools/number-base-converter"

describe("NumberBaseConverter", () => {
  test("converts decimal and prefixed inputs across binary, octal, decimal, and hex", () => {
    render(<NumberBaseConverter />)

    const input = screen.getByPlaceholderText(
      "Enter a number (supports 0b, 0o, 0x)"
    )
    fireEvent.change(input, { target: { value: "255" } })

    const output = screen.getByDisplayValue(
      /Binary: 11111111/
    ) as HTMLTextAreaElement
    expect(output.value).toContain("Binary: 11111111")
    expect(output.value).toContain("Octal: 377")
    expect(output.value).toContain("Decimal: 255")
    expect(output.value).toContain("Hex: FF")

    fireEvent.change(input, { target: { value: "0x2A" } })
    expect(output.value).toContain("Decimal: 42")
    expect(output.value).toContain("Binary: 101010")
  })

  test("handles invalid input and clears cleanly", () => {
    render(<NumberBaseConverter />)

    const input = screen.getByPlaceholderText(
      "Enter a number (supports 0b, 0o, 0x)"
    ) as HTMLInputElement
    fireEvent.change(input, { target: { value: "not-a-number" } })
    expect(
      screen.getByDisplayValue("Enter a valid number to see conversions")
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(input.value).toBe("")
  })
})

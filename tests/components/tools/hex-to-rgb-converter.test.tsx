import { fireEvent, render, screen } from "@testing-library/react"

import { HexToRgbConverter } from "@/components/tools/hex-to-rgb-converter"

describe("HexToRgbConverter", () => {
  test("parses 3/6/8-digit HEX into RGB channels and validates invalid hex strings", () => {
    render(<HexToRgbConverter />)

    const input = screen.getByLabelText(/HEX Code/i)
    fireEvent.change(input, { target: { value: "#0f8" } })
    expect(screen.getByText("rgb(0, 255, 136)")).toBeInTheDocument()

    fireEvent.change(input, { target: { value: "#11223380" } })
    expect(screen.getByText(/rgba\(17, 34, 51, 0\.502\)/)).toBeInTheDocument()

    fireEvent.change(input, { target: { value: "#zzzzzz" } })
    expect(
      screen.getByText(/Enter a valid 3, 4, 6, or 8-digit hexadecimal color/i)
    ).toBeInTheDocument()
  })
})

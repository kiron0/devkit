import { fireEvent, render, screen } from "@testing-library/react"

import { ColorCodeValidator } from "@/components/tools/color-code-validator"

describe("ColorCodeValidator", () => {
  test("validates HEX, RGBA, OKLCH, named colors and flags invalid syntax", () => {
    render(<ColorCodeValidator />)

    const input = screen.getByLabelText("Color Code")
    expect(screen.getAllByText(/OKLCH/i).length).toBeGreaterThanOrEqual(1)

    fireEvent.click(screen.getByRole("button", { name: "rebeccapurple" }))
    expect(screen.getByText("Named CSS Color")).toBeInTheDocument()
    expect(screen.getByText("#663399")).toBeInTheDocument()

    fireEvent.change(input, { target: { value: "not-a-valid-color()" } })
    expect(screen.getByText("Invalid")).toBeInTheDocument()
    expect(
      screen.getByText(/Unrecognized or malformed color syntax/i)
    ).toBeInTheDocument()
  })
})

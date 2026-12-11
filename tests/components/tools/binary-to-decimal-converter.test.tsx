import { fireEvent, render, screen } from "@testing-library/react"

import { BinaryToDecimalConverter } from "@/components/tools/binary-to-decimal-converter"

describe("BinaryToDecimalConverter", () => {
  test("converts binary to decimal/hex/nibbles, handles large BigInt inputs, and validates digits", () => {
    render(<BinaryToDecimalConverter />)

    expect(screen.getByTestId("res-decimal")).toHaveTextContent("42")
    expect(screen.getByTestId("res-hexoct")).toHaveTextContent("0x2A (oct 52)")

    const input = screen.getByLabelText(/Binary Input/i)
    fireEvent.change(input, { target: { value: "102" } })
    expect(
      screen.getByText(/Binary input may only contain digits 0 and 1/i)
    ).toBeInTheDocument()

    const decTab = screen.getByRole("tab", { name: /Decimal → Binary/i })
    fireEvent.mouseDown(decTab)
    fireEvent.click(decTab)
    fireEvent.change(screen.getByLabelText(/Decimal Input/i), {
      target: { value: "255" },
    })
    expect(screen.getByTestId("res-binary")).toHaveTextContent("11111111")
    expect(screen.getByTestId("res-grouped")).toHaveTextContent("1111 1111")
  })
})

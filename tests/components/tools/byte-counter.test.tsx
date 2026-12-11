import { fireEvent, render, screen } from "@testing-library/react"

import { ByteCounter } from "@/components/tools/byte-counter"

describe("ByteCounter", () => {
  test("calculates UTF-8 multibyte, UTF-16 code units, and Base64 payload sizes", () => {
    render(<ByteCounter />)

    const input = screen.getByPlaceholderText(
      /Paste text, emojis, or CJK characters/i
    )
    // "🚀a" -> UTF-8: 4 + 1 = 5 bytes; UTF-16: 3 units = 6 bytes; Code Points: 2
    fireEvent.change(input, { target: { value: "🚀a" } })

    expect(screen.getByText("5")).toBeInTheDocument() // UTF-8 bytes
    expect(screen.getByText("6")).toBeInTheDocument() // UTF-16 bytes
    expect(screen.getByText(/3 code units/i)).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument() // code points
    expect(screen.getByText("8 B")).toBeInTheDocument() // Base64 ceil(5/3)*4 = 8
    expect(screen.getByText("40 bits")).toBeInTheDocument()
  })
})

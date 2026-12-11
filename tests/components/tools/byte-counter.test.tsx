import { fireEvent, render, screen } from "@testing-library/react"

import { ByteCounter } from "@/components/tools/byte-counter"

describe("ByteCounter", () => {
  test("calculates UTF-8 multibyte, UTF-16 code units, and Base64 payload sizes", () => {
    render(<ByteCounter />)

    const input = screen.getByPlaceholderText(
      /Paste text, emojis, or CJK characters/i
    )
    fireEvent.change(input, { target: { value: "🚀a" } })

    expect(screen.getByText("5")).toBeInTheDocument()
    expect(screen.getByText("6")).toBeInTheDocument()
    expect(screen.getByText(/3 code units/i)).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("8 B")).toBeInTheDocument()
    expect(screen.getByText("40 bits")).toBeInTheDocument()
  })
})

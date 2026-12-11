import { fireEvent, render, screen } from "@testing-library/react"

import { HexAsciiConverter } from "@/components/tools/hex-ascii-converter"

describe("HexAsciiConverter", () => {
  test("converts ASCII/UTF-8 to formatted hex bytes and validates hex decoding", () => {
    render(<HexAsciiConverter />)

    const output = screen.getByPlaceholderText(
      "Converted output will appear here..."
    ) as HTMLTextAreaElement
    expect(output.value).toBe("44 65 76 4b 69 74")

    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: /Prefix/i }))
    expect(output.value).toBe("0x44 0x65 0x76 0x4b 0x69 0x74")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    expect(output.value).toBe("DevKit")

    const hexInput = screen.getByPlaceholderText(/Enter hex bytes/i)
    fireEvent.change(hexInput, { target: { value: "abc" } })
    expect(screen.getByText(/Invalid hex byte sequence/i)).toBeInTheDocument()
  })
})

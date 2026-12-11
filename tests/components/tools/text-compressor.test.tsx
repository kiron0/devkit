import { fireEvent, render, screen } from "@testing-library/react"

import { TextCompressor } from "@/components/tools/text-compressor"

describe("TextCompressor", () => {
  test("compresses UTF-8 text to Base64 LZW payload, round-trips back, and flags corrupt input", () => {
    render(<TextCompressor />)

    const input = screen.getByPlaceholderText(
      /Enter plain text to compress/i
    ) as HTMLTextAreaElement
    const output = screen.getByPlaceholderText(
      "Result will appear here..."
    ) as HTMLTextAreaElement

    const sample = "alpha beta gamma ".repeat(40) + "🚀"
    fireEvent.change(input, { target: { value: sample } })

    const compressed = output.value
    expect(compressed.length).toBeGreaterThan(0)
    expect(compressed.length).toBeLessThan(sample.length)

    // Swap into Decompress mode and verify lossless Unicode round-trip
    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    expect(output.value).toBe(sample)

    // Corrupted payload shows error
    const decompInput = screen.getByPlaceholderText(
      /Paste compressed Base64 payload/i
    )
    fireEvent.change(decompInput, { target: { value: "not-valid-payload" } })
    expect(
      screen.getByText(/Unrecognized compressed payload header|Invalid Base64/i)
    ).toBeInTheDocument()
  })
})

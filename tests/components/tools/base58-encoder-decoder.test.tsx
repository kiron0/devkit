import { fireEvent, render, screen } from "@testing-library/react"

import { Base58EncoderDecoder } from "@/components/tools/base58-encoder-decoder"

describe("Base58EncoderDecoder", () => {
  test("encodes and decodes UTF-8 & leading-zero Hex bytes and flags invalid Base58 characters", () => {
    render(<Base58EncoderDecoder />)

    const inputArea = screen.getByPlaceholderText(
      /Enter text to Base58-encode/i
    )
    const outputArea = screen.getByPlaceholderText(
      "Result will appear here..."
    ) as HTMLTextAreaElement

    fireEvent.change(inputArea, { target: { value: "Hello World!" } })
    expect(outputArea.value).toBe("2NEpo7TZRRrLZSi2U")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    expect(outputArea.value).toBe("Hello World!")

    // Check invalid character validation in decode mode ('0', 'O', 'I', 'l' are excluded from Base58)
    const decodeInput = screen.getByPlaceholderText(
      /Enter Base58 string to decode/i
    )
    fireEvent.change(decodeInput, { target: { value: "0OIl" } })
    expect(screen.getByText(/Invalid Base58 character/i)).toBeInTheDocument()

    // Switch back to encode + hex bytes with leading zero bytes
    const encodeTab = screen.getByRole("tab", { name: /^Encode$/i })
    fireEvent.mouseDown(encodeTab)
    fireEvent.click(encodeTab)
    const hexTab = screen.getByRole("tab", { name: /Hex Bytes/i })
    fireEvent.mouseDown(hexTab)
    fireEvent.click(hexTab)

    const hexInput = screen.getByPlaceholderText(/Enter hex bytes/i)
    fireEvent.change(hexInput, { target: { value: "000001" } })
    expect(outputArea.value).toBe("112")
  })
})

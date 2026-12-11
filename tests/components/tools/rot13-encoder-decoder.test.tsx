import { fireEvent, render, screen } from "@testing-library/react"

import { Rot13EncoderDecoder } from "@/components/tools/rot13-encoder-decoder"

describe("Rot13EncoderDecoder", () => {
  test("applies reversible ROT13, custom Caesar shift, and ASCII ROT47", () => {
    render(<Rot13EncoderDecoder />)

    const input = screen.getByPlaceholderText(
      "Enter text to shift..."
    ) as HTMLTextAreaElement
    const output = screen.getByPlaceholderText(
      "Transformed text will appear here..."
    ) as HTMLTextAreaElement

    fireEvent.change(input, { target: { value: "Hello World!" } })
    expect(output.value).toBe("Uryyb Jbeyq!")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    expect(output.value).toBe("Hello World!")

    const caesarTab = screen.getByRole("tab", { name: /Custom Shift/i })
    fireEvent.mouseDown(caesarTab)
    fireEvent.click(caesarTab)
    fireEvent.change(input, { target: { value: "abcXYZ" } })
    fireEvent.change(screen.getByLabelText("Shift"), { target: { value: "1" } })
    expect(output.value).toBe("bcdYZA")

    const rot47Tab = screen.getByRole("tab", { name: /ROT47/i })
    fireEvent.mouseDown(rot47Tab)
    fireEvent.click(rot47Tab)
    fireEvent.change(input, { target: { value: "DevKit!" } })
    const encoded47 = output.value
    fireEvent.change(input, { target: { value: encoded47 } })
    expect(output.value).toBe("DevKit!")
  })
})

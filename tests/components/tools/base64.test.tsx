import { fireEvent, render, screen } from "@testing-library/react"

import { Base64Tool } from "@/components/tools/base64"

describe("Base64Tool", () => {
  test("encodes ASCII and UTF-8 text to Base64", () => {
    render(<Base64Tool />)

    const input = screen.getByPlaceholderText("Enter text to encode...")
    fireEvent.change(input, { target: { value: "Hello, café!" } })

    const output = screen.getByPlaceholderText(
      "Base64 encoded text will appear here..."
    ) as HTMLTextAreaElement
    expect(output.value).toBe("SGVsbG8sIGNhZsOpIQ==")
  })

  test("decodes valid Base64 back to plain text and shows error for invalid Base64", () => {
    render(<Base64Tool />)

    fireEvent.click(screen.getByRole("button", { name: /^Decode$/i }))

    const b64Input = screen.getByPlaceholderText(
      "Paste Base64 string to decode..."
    )
    fireEvent.change(b64Input, { target: { value: "SGVsbG8sIERldktpdCE=" } })

    const plainOutput = screen.getByPlaceholderText(
      "Decoded text will appear here..."
    ) as HTMLTextAreaElement
    expect(plainOutput.value).toBe("Hello, DevKit!")

    fireEvent.change(b64Input, { target: { value: "%%%not-valid-base64%%%" } })
    expect(plainOutput.value).toBe("")
  })

  test("loads sample data, switches mode, and clears all fields", () => {
    render(<Base64Tool />)

    fireEvent.click(screen.getByRole("button", { name: /Sample Data/i }))
    const plain = screen.getByPlaceholderText(
      "Enter text to encode..."
    ) as HTMLTextAreaElement
    const encoded = screen.getByPlaceholderText(
      "Base64 encoded text will appear here..."
    ) as HTMLTextAreaElement
    expect(plain.value).toContain("DevKit")
    expect(encoded.value.length).toBeGreaterThan(20)

    fireEvent.click(screen.getByRole("button", { name: /Switch Mode/i }))
    expect(screen.getByText(/Decoding mode/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Clear All/i }))
    expect(
      (
        screen.getByPlaceholderText(
          "Paste Base64 string to decode..."
        ) as HTMLTextAreaElement
      ).value
    ).toBe("")
  })
})

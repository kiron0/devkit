import { fireEvent, render, screen } from "@testing-library/react"

import { DataUrlGenerator } from "@/components/tools/data-url-generator"

describe("DataUrlGenerator", () => {
  test("encodes UTF-8 payloads into Base64/charset data URLs and decodes back accurately", () => {
    render(<DataUrlGenerator />)

    const payload = screen.getByLabelText("Source Payload")
    fireEvent.change(payload, { target: { value: "Hello DevKit 🚀" } })

    const dataOut = screen.getByLabelText(
      "Generated Data URL"
    ) as HTMLTextAreaElement
    expect(dataOut.value).toMatch(/^data:image\/svg\+xml;base64,/)

    fireEvent.click(screen.getByLabelText(/Base64 Encode/i))
    expect(dataOut.value).toContain(";charset=utf-8,Hello%20DevKit")

    const decodeTab = screen.getByRole("tab", { name: /Decode Data URL/i })
    fireEvent.mouseDown(decodeTab)
    fireEvent.click(decodeTab)

    expect(
      (screen.getByLabelText("Decoded Payload") as HTMLTextAreaElement).value
    ).toBe("Hello, DevKit!")
  })
})

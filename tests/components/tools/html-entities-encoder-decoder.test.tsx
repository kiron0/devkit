import { fireEvent, render, screen } from "@testing-library/react"

import { HtmlEntitiesEncoderDecoder } from "@/components/tools/html-entities-encoder-decoder"

describe("HtmlEntitiesEncoderDecoder", () => {
  test("encodes HTML characters & symbols to entities and decodes named/decimal/hex entities", () => {
    render(<HtmlEntitiesEncoderDecoder />)

    const inputArea = screen.getByPlaceholderText(
      "Enter text or HTML entities..."
    )
    const outputArea = screen.getByPlaceholderText(
      "Converted output will appear here..."
    ) as HTMLTextAreaElement

    fireEvent.change(inputArea, {
      target: { value: '<a href="x">5 & 3 ©</a>' },
    })
    expect(outputArea.value).toBe(
      "&lt;a href=&quot;x&quot;&gt;5 &amp; 3 &copy;&lt;/a&gt;"
    )

    // Switch to Decode
    const decodeTab = screen.getByRole("tab", { name: /^Decode$/i })
    fireEvent.mouseDown(decodeTab)
    fireEvent.click(decodeTab)

    fireEvent.change(inputArea, {
      target: { value: "&lt;b&gt;DevKit &#64; &#x1F680;&lt;/b&gt;" },
    })
    expect(outputArea.value).toBe("<b>DevKit @ 🚀</b>")
  })
})

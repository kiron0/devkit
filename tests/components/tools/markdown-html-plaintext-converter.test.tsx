import { fireEvent, render, screen } from "@testing-library/react"

import { MarkdownHtmlPlaintextConverter } from "@/components/tools/markdown-html-plaintext-converter"

describe("MarkdownHtmlPlaintextConverter", () => {
  test("converts Markdown to semantic HTML and stripped plain text", () => {
    render(<MarkdownHtmlPlaintextConverter />)

    const output = screen.getByPlaceholderText(
      "Converted output will appear here..."
    ) as HTMLTextAreaElement
    expect(output.value).toContain("<h1>Release Notes</h1>")
    expect(output.value).toContain("<strong>DevKit</strong>")
    expect(output.value).toContain("<li>Zero server uploads</li>")

    const plainTab = screen.getByRole("tab", { name: /To Plain Text/i })
    fireEvent.mouseDown(plainTab)
    fireEvent.click(plainTab)
    expect(output.value).not.toContain("<h1>")
    expect(output.value).toContain("Release Notes")
    expect(output.value).toContain("• Zero server uploads")
  })
})

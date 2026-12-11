import { fireEvent, render, screen } from "@testing-library/react"

import { MarkdownToHtmlPreviewer } from "@/components/tools/markdown-to-html-previewer"

describe("MarkdownToHtmlPreviewer", () => {
  test("renders live Markdown headings/lists and switches to HTML source output", () => {
    const { container } = render(<MarkdownToHtmlPreviewer />)

    expect(screen.getByTestId("md-rendered-preview")).toHaveTextContent(
      "DevKit Markdown Preview"
    )

    fireEvent.change(screen.getByPlaceholderText("Write Markdown here..."), {
      target: { value: "## Custom Heading\n\n- Alpha\n- Beta" },
    })
    expect(screen.getByTestId("md-rendered-preview")).toHaveTextContent(
      "Custom Heading"
    )

    const htmlTab = screen.getByRole("tab", { name: /HTML Source/i })
    fireEvent.mouseDown(htmlTab)
    fireEvent.click(htmlTab)
    const htmlCode = container.querySelector("pre")?.textContent ?? ""
    expect(htmlCode).toContain("<h2>Custom Heading</h2>")
    expect(htmlCode).toContain("<li>Alpha</li>")
  })
})

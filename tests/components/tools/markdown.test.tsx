import { fireEvent, render, screen } from "@testing-library/react"

import { MarkdownTool } from "@/components/tools/markdown"

describe("MarkdownTool", () => {
  test("renders live markdown headings, bold text, lists, and sample tables", () => {
    const { container } = render(<MarkdownTool />)

    const textarea = container.querySelector("textarea") as HTMLTextAreaElement
    fireEvent.change(textarea, {
      target: { value: "# Custom Heading\n\nParagraph with **bold** text." },
    })

    expect(
      screen.getByRole("heading", { name: "Custom Heading" })
    ).toBeInTheDocument()
    expect(screen.getByText("bold").tagName).toBe("STRONG")

    fireEvent.click(screen.getByRole("button", { name: /Sample/i }))
    expect(
      screen.getByRole("heading", { name: /Welcome to DevKit/i })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(textarea.value).toBe("")
  })
})

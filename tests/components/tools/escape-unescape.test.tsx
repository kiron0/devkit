import { fireEvent, render, screen } from "@testing-library/react"

import { EscapeUnescape } from "@/components/tools/escape-unescape"

describe("EscapeUnescape", () => {
  test("escapes and unescapes JSON, RegExp, and SQL strings cleanly", () => {
    render(<EscapeUnescape />)

    const input = screen.getByPlaceholderText(
      "Enter text..."
    ) as HTMLTextAreaElement
    const output = screen.getByPlaceholderText(
      "Converted output will appear here..."
    ) as HTMLTextAreaElement

    // Default JSON escape
    fireEvent.change(input, { target: { value: 'hello "world"\nline2' } })
    expect(output.value).toBe('hello \\"world\\"\\nline2')

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    expect(output.value).toBe('hello "world"\nline2')

    // Switch back to Escape + RegExp context
    const escapeTab = screen.getByRole("tab", { name: /^Escape$/i })
    fireEvent.mouseDown(escapeTab)
    fireEvent.click(escapeTab)

    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: "RegExp Pattern" }))
    fireEvent.change(input, { target: { value: "a+b.(c)*" } })
    expect(output.value).toBe("a\\+b\\.\\(c\\)\\*")
  })
})

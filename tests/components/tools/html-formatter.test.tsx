import { fireEvent, render, screen } from "@testing-library/react"

import { HtmlFormatter } from "@/components/tools/html-formatter"

describe("HtmlFormatter", () => {
  test("pretty-prints messy HTML and toggles single-line minification", () => {
    const { container } = render(<HtmlFormatter />)

    const formatted = container.querySelector("pre")?.textContent ?? ""
    expect(formatted).toContain("<!doctype html>")
    expect(formatted).toContain("\n")
    expect(formatted).toContain("<h1>Hello</h1>")

    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain(">\n")
    expect(minified).toContain("<h1>Hello</h1><p>Format me cleanly.</p>")

    fireEvent.click(screen.getByLabelText("Minify"))
    const input = screen.getByPlaceholderText("Paste HTML to format...")
    fireEvent.change(input, {
      target: { value: "<div><section><span>Hi</span></section></div>" },
    })
    const custom = container.querySelector("pre")?.textContent ?? ""
    expect(custom).toContain("<div>")
    expect(custom).toContain("<span>Hi</span>")
  })
})

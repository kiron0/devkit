import { fireEvent, render, screen } from "@testing-library/react"

import { HtmlJsxConverter } from "@/components/tools/html-jsx-converter"

describe("HtmlJsxConverter", () => {
  test("converts HTML attributes, style strings, comments, and void tags to JSX and swaps back", () => {
    const { container } = render(<HtmlJsxConverter />)

    const jsxOut = container.querySelector("pre")?.textContent ?? ""
    expect(jsxOut).toContain("{/* Hero CTA */}")
    expect(jsxOut).toContain('htmlFor="email"')
    expect(jsxOut).toContain('className="field-label"')
    expect(jsxOut).toContain("tabIndex=")
    expect(jsxOut).toContain("readOnly")
    expect(jsxOut).toContain('{ borderColor: "#2563eb", paddingLeft: "12px" }')
    expect(jsxOut).toContain("/>")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    const htmlOut = container.querySelector("pre")?.textContent ?? ""
    expect(htmlOut).toContain("<!-- Hero CTA -->")
    expect(htmlOut).toContain('for="email"')
    expect(htmlOut).toContain('class="field-label"')
    expect(htmlOut).toContain(
      'style="border-color: #2563eb; padding-left: 12px"'
    )
  })
})

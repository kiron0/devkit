import { fireEvent, render, screen } from "@testing-library/react"

import { XmlFormatter } from "@/components/tools/xml-formatter"

describe("XmlFormatter", () => {
  test("formats nested XML while preserving declarations, CDATA, and self-closing nodes", () => {
    const { container } = render(<XmlFormatter />)

    const initial = container.querySelector("pre")?.textContent ?? ""
    expect(initial).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(initial).toContain('  <book id="1">')
    expect(initial).toContain("    <title>DevKit Guide</title>")
    expect(initial).toContain("    <available/>")

    const input = screen.getByPlaceholderText("Paste XML markup...")
    fireEvent.change(input, {
      target: {
        value: "<root><!-- note --><item><![CDATA[<raw/>]]></item></root>",
      },
    })
    const custom = container.querySelector("pre")?.textContent ?? ""
    expect(custom).toContain("<!-- note -->")
    expect(custom).toContain("<![CDATA[<raw/>]]>")

    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain("\n")
    expect(minified).toContain(
      "<root><!-- note --><item><![CDATA[<raw/>]]></item></root>"
    )
  })
})

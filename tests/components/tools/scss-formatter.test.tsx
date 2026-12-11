import { fireEvent, render, screen } from "@testing-library/react"

import { ScssFormatter } from "@/components/tools/scss-formatter"

describe("ScssFormatter", () => {
  test("pretty-prints nested SCSS preserving // comments and minifies without corrupting URLs", () => {
    const { container } = render(<ScssFormatter />)

    const initial = container.querySelector("pre")?.textContent ?? ""
    expect(initial).toContain("// Primary button variables")
    expect(initial).toContain(".btn {")
    expect(initial).toContain("  &:hover {")

    fireEvent.change(screen.getByPlaceholderText("Paste SCSS code..."), {
      target: {
        value:
          '// keep url\n.hero{background:url("https://example.com/bg.png");color:#fff;}',
      },
    })
    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain("// keep url")
    expect(minified).toContain('url("https://example.com/bg.png")')
  })
})

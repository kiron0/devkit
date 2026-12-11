import { fireEvent, render, screen } from "@testing-library/react"

import { LessFormatter } from "@/components/tools/less-formatter"

describe("LessFormatter", () => {
  test("beautifies nested LESS rules/variables and toggles minified output", () => {
    const { container } = render(<LessFormatter />)

    const formatted = container.querySelector("pre")?.textContent ?? ""
    expect(formatted).toContain("@primary: #2563eb;")
    expect(formatted).toContain("  &:hover {")

    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain("// Card styles")
    expect(minified).toContain(".card{background:#fff;")
  })
})

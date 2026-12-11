import { fireEvent, render, screen } from "@testing-library/react"

import { CssFormatter } from "@/components/tools/css-formatter"

describe("CssFormatter", () => {
  test("beautifies compact CSS, controls blank lines between rules, and minifies", () => {
    const { container } = render(<CssFormatter />)

    const initial = container.querySelector("pre")?.textContent ?? ""
    expect(initial).toContain(".card {")
    expect(initial).toContain("display: flex;")
    expect(initial).toContain("}\n\n.card:hover")

    fireEvent.click(screen.getByLabelText(/Blank Line Between Rules/i))
    const compactRules = container.querySelector("pre")?.textContent ?? ""
    expect(compactRules).not.toContain("}\n\n.card:hover")
    expect(compactRules).toContain("}\n.card:hover")

    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).toContain(
      ".card{display:flex;padding:16px;border-radius:12px}.card:hover{border-color:#2563eb}"
    )
  })
})

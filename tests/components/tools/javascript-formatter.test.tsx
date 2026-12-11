import { fireEvent, render, screen } from "@testing-library/react"

import { JavascriptFormatter } from "@/components/tools/javascript-formatter"

describe("JavascriptFormatter", () => {
  test("beautifies compact JavaScript, switches indent/minify, and formats custom code", () => {
    const { container } = render(<JavascriptFormatter />)

    const initial = container.querySelector("pre")?.textContent ?? ""
    expect(initial).toContain("function sum(items) {")
    expect(initial).toContain("  return items.reduce((acc, n) => {")

    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain("\n  return")
    expect(minified).toContain("function sum(items){")

    fireEvent.click(screen.getByLabelText("Minify"))
    const textarea = screen.getByPlaceholderText("Paste JavaScript code...")
    fireEvent.change(textarea, {
      target: { value: "const double=(x)=>{return x*2;};" },
    })
    const formatted = container.querySelector("pre")?.textContent ?? ""
    expect(formatted).toContain("const double = (x) => {")
    expect(formatted).toContain("  return x * 2;")

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect((textarea as HTMLTextAreaElement).value).toBe("")
  })
})

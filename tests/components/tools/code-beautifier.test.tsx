import { fireEvent, render, screen } from "@testing-library/react"

import { CodeBeautifier } from "@/components/tools/code-beautifier"

describe("CodeBeautifier", () => {
  test("beautifies and minifies JavaScript code", () => {
    const { container } = render(<CodeBeautifier />)

    const input = screen.getByPlaceholderText(
      "Paste your JAVASCRIPT code here..."
    )
    fireEvent.change(input, {
      target: { value: "function add(a,b){return a+b;}" },
    })

    expect(screen.getByText(/Valid/i)).toBeInTheDocument()
    const codeText = container.querySelector("pre")?.textContent ?? ""
    expect(codeText).toContain("function add(a, b)")
    expect(codeText).toContain("return a + b;")

    // Switch action Select from Beautify to Minify
    const comboboxes = screen.getAllByRole("combobox")
    fireEvent.click(comboboxes[1])
    fireEvent.click(screen.getByRole("option", { name: "Minify" }))

    const minifiedText = container.querySelector("pre")?.textContent ?? ""
    expect(minifiedText).toBe("function add(a,b){return a+b}")
  })

  test("loads sample code and clears all fields", () => {
    render(<CodeBeautifier />)

    fireEvent.click(screen.getByRole("button", { name: /Sample/i }))
    const input = screen.getByPlaceholderText(
      "Paste your JAVASCRIPT code here..."
    ) as HTMLTextAreaElement
    expect(input.value.length).toBeGreaterThan(20)

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(input.value).toBe("")
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { MinifyJavascript } from "@/components/tools/minify-javascript"

describe("MinifyJavascript", () => {
  test("strips comments and whitespace while preserving string & regex literals", () => {
    const { container } = render(<MinifyJavascript />)

    const out = container.querySelector("pre")?.textContent ?? ""
    expect(out).not.toContain("Compute discounted total")
    expect(out).toContain("/\\d+/g")
    expect(out).toContain('"total price: "')

    const input = screen.getByPlaceholderText(/Paste JavaScript code/i)
    fireEvent.change(input, {
      target: {
        value:
          'const url = "https://example.com/a//b"; // trailing comment\nreturn url;',
      },
    })
    const out2 = container.querySelector("pre")?.textContent ?? ""
    expect(out2).toContain('"https://example.com/a//b"')
    expect(out2).not.toContain("trailing comment")
  })
})

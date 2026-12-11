import { fireEvent, render, screen } from "@testing-library/react"

import { MinifyCss } from "@/components/tools/minify-css"

describe("MinifyCss", () => {
  test("strips CSS comments and whitespace while shortening 0px -> 0 when enabled", () => {
    const { container } = render(<MinifyCss />)

    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain("/* Card component */")
    expect(minified).toContain("padding:0 16px")
    expect(minified).toContain("margin:0 auto")
    expect(minified).not.toContain(";} ")

    fireEvent.click(screen.getByLabelText(/Shorten 0px/i))
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "padding:0px 16px"
    )
  })
})

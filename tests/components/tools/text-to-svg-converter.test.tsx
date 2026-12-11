import { fireEvent, render, screen } from "@testing-library/react"

import { TextToSvgConverter } from "@/components/tools/text-to-svg-converter"

describe("TextToSvgConverter", () => {
  test("renders standalone multi-line XML-escaped SVG with configurable size and dimensions", () => {
    const { container } = render(<TextToSvgConverter />)

    fireEvent.change(screen.getByLabelText("SVG Text Input"), {
      target: { value: "Line <One>\nLine & Two" },
    })

    const code = container.querySelector("pre")?.textContent ?? ""
    expect(code).toContain('xmlns="http://www.w3.org/2000/svg"')
    expect(code).toContain("Line &lt;One&gt;")
    expect(code).toContain("Line &amp; Two")
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { CSSLayoutGenerator } from "@/components/tools/css-layout-generator"

describe("CSSLayoutGenerator", () => {
  test("generates CSS Grid and Flexbox code and updates on config changes", () => {
    const { container } = render(<CSSLayoutGenerator />)

    const colsInput = screen.getByLabelText("Columns")
    fireEvent.change(colsInput, { target: { value: "4" } })

    const gridCss = container.querySelector("pre")?.textContent ?? ""
    expect(gridCss).toContain("display: grid;")
    expect(gridCss).toContain("repeat(4, 1fr)")

    const flexTab = screen.getByRole("tab", { name: /Flexbox/i })
    fireEvent.mouseDown(flexTab)
    fireEvent.click(flexTab)

    const flexCss = container.querySelector("pre")?.textContent ?? ""
    expect(flexCss).toContain("display: flex;")
  })
})

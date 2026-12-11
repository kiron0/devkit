import { fireEvent, render, screen } from "@testing-library/react"

import { CssTriangleGenerator } from "@/components/tools/css-triangle-generator"

describe("CssTriangleGenerator", () => {
  test("switches directions and toggles between border-hack CSS and clip-path CSS", () => {
    const { container } = render(<CssTriangleGenerator />)

    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "border-width: 0 60px 100px 60px;"
    )

    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: "Bottom" }))
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "border-width: 100px 60px 0 60px;"
    )

    const clipTab = screen.getByRole("tab", { name: /Clip-Path Polygon/i })
    fireEvent.mouseDown(clipTab)
    fireEvent.click(clipTab)
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "clip-path: polygon(0% 0%, 100% 0%, 50% 100%);"
    )
  })
})

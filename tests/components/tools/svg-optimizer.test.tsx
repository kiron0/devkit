import { fireEvent, render, screen } from "@testing-library/react"

import { SvgOptimizer } from "@/components/tools/svg-optimizer"

describe("SvgOptimizer", () => {
  test("strips metadata, comments, empty groups, and rounds decimals while reporting byte savings", () => {
    const { container } = render(<SvgOptimizer />)

    const opt = container.querySelector("pre")?.textContent ?? ""
    expect(opt).not.toContain("<!-- Exported from Design Tool -->")
    expect(opt).not.toContain("<metadata>")
    expect(opt).not.toContain("<g>")
    expect(opt).toContain('cx="12"')
    expect(opt).toContain('r="9.5"')
    expect(screen.getByTestId("svgo-savings").textContent).toMatch(/% saved/)

    fireEvent.click(screen.getByLabelText(/Remove Width\/Height/i))
    const noDims = container.querySelector("pre")?.textContent ?? ""
    expect(noDims).not.toContain('width="128"')
  })
})

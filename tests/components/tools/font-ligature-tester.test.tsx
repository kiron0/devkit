import { fireEvent, render, screen } from "@testing-library/react"

import { FontLigatureTester } from "@/components/tools/font-ligature-tester"

describe("FontLigatureTester", () => {
  test("toggles OpenType feature tags and emits accurate font-feature-settings CSS", () => {
    const { container } = render(<FontLigatureTester />)

    const initialCss = container.querySelector("pre")?.textContent ?? ""
    expect(initialCss).toContain('"liga" 1, "calt" 1, "zero" 1')

    fireEvent.click(screen.getByLabelText("Toggle tnum"))
    const withTnum = container.querySelector("pre")?.textContent ?? ""
    expect(withTnum).toContain('"tnum" 1')

    fireEvent.click(screen.getByLabelText("Toggle liga"))
    const withoutLiga = container.querySelector("pre")?.textContent ?? ""
    expect(withoutLiga).not.toContain('"liga" 1')
  })
})

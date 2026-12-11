import { fireEvent, render, screen } from "@testing-library/react"

import { CSSAnimationGenerator } from "@/components/tools/css-animation-generator"

describe("CSSAnimationGenerator", () => {
  test("updates generated keyframes CSS when animation name changes and applies presets", () => {
    const { container } = render(<CSSAnimationGenerator />)

    const nameInput = screen.getByLabelText("Animation Name")
    fireEvent.change(nameInput, { target: { value: "slide-in" } })

    const cssText = container.querySelector("pre")?.textContent ?? ""
    expect(cssText).toContain("@keyframes slide-in")

    const presetsTab = screen.getByRole("tab", { name: /Presets/i })
    fireEvent.mouseDown(presetsTab)
    fireEvent.click(presetsTab)

    expect(screen.getByText(/Bounce/i)).toBeInTheDocument()
  })
})

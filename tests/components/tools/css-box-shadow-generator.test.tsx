import { fireEvent, render, screen } from "@testing-library/react"

import { CSSBoxShadowGenerator } from "@/components/tools/css-box-shadow-generator"

describe("CSSBoxShadowGenerator", () => {
  test("adds shadow layers, toggles inset, and generates CSS & Tailwind output", () => {
    const { container } = render(<CSSBoxShadowGenerator />)

    expect(screen.getByText("Layer 1")).toBeInTheDocument()
    const cssText = container.querySelector("pre")?.textContent ?? ""
    expect(cssText).toContain("box-shadow:")

    fireEvent.click(screen.getByRole("button", { name: /Add Layer/i }))
    expect(screen.getByText("Layer 2")).toBeInTheDocument()

    fireEvent.click(screen.getAllByLabelText("Inset shadow")[0])
    const updatedCss = container.querySelector("pre")?.textContent ?? ""
    expect(updatedCss).toContain("inset")
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { FontPreviewer } from "@/components/tools/font-previewer"

describe("FontPreviewer", () => {
  test("updates specimen preview text, font size, and line height dynamically", () => {
    render(<FontPreviewer />)

    const stage = screen.getByTestId("font-preview-stage")
    expect(stage.style.fontSize).toBe("32px")

    fireEvent.change(screen.getByLabelText("Preview Sample Input"), {
      target: { value: "Custom Typography Specimen" },
    })
    expect(stage).toHaveTextContent("Custom Typography Specimen")

    const slider = screen.getByRole("slider", { name: /Size \(32px\)/i })
    slider.focus()
    fireEvent.keyDown(slider, { key: "ArrowRight" })
    expect(stage.style.fontSize).toBe("33px")
  })
})

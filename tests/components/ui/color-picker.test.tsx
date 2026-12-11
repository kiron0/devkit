import { fireEvent, render, screen } from "@testing-library/react"

import { ColorPicker } from "@/components/ui/color-picker"

describe("ColorPicker", () => {
  test("opens shadcn popover, updates hex via text input, and triggers quick swatch selection", () => {
    const onChange = vi.fn()
    render(
      <ColorPicker
        aria-label="Accent Color"
        value="#2563eb"
        onChange={onChange}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: "Accent Color" }))
    const hexInput = screen.getByLabelText("Popover HEX input")
    fireEvent.change(hexInput, { target: { value: "#ef4444" } })
    expect(onChange).toHaveBeenCalledWith("#ef4444")

    fireEvent.click(
      screen.getByRole("button", { name: "Select color #10b981" })
    )
    expect(onChange).toHaveBeenCalledWith("#10b981")
  })
})

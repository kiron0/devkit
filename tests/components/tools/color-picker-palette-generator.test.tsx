import { fireEvent, render, screen } from "@testing-library/react"

import { ColorPickerPaletteGenerator } from "@/components/tools/color-picker-palette-generator"

describe("ColorPickerPaletteGenerator", () => {
  test("updates RGB/HSL & 50-950 CSS variables and manages favorite colors", () => {
    const { container } = render(<ColorPickerPaletteGenerator />)

    fireEvent.change(screen.getByLabelText("HEX Code"), {
      target: { value: "#ff0000" },
    })
    fireEvent.change(screen.getByLabelText("Token Prefix"), {
      target: { value: "accent" },
    })

    expect(screen.getByText("255, 0, 0")).toBeInTheDocument()
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "--accent-500:"
    )

    fireEvent.click(screen.getByRole("button", { name: /Save Favorite/i }))
    expect(screen.getByText("Saved Favorites (3)")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Remove #ff0000/i }))
    expect(screen.getByText("Saved Favorites (2)")).toBeInTheDocument()
  })
})

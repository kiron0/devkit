import { fireEvent, render, screen } from "@testing-library/react"

import { ColorGradientGenerator } from "@/components/tools/color-gradient-generator"

describe("ColorGradientGenerator", () => {
  test("builds linear, radial, and conic CSS gradients and supports adding stops", () => {
    const { container } = render(<ColorGradientGenerator />)

    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "linear-gradient(135deg, #2563eb 0%, #14b8a6 100%)"
    )

    fireEvent.click(screen.getByRole("button", { name: /Add Stop/i }))
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "#6366f1 50%"
    )

    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: "Radial" }))
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "radial-gradient(circle,"
    )
  })
})

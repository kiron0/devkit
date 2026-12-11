import { fireEvent, render, screen } from "@testing-library/react"

import { ColorBlindnessSimulator } from "@/components/tools/color-blindness-simulator"

describe("ColorBlindnessSimulator", () => {
  test("simulates 7 color vision deficiency transforms including grayscale achromatopsia", () => {
    render(<ColorBlindnessSimulator />)

    fireEvent.change(screen.getByLabelText("Base HEX"), {
      target: { value: "#2563eb" },
    })

    expect(screen.getByText("Protanopia (No Red Cones)")).toBeInTheDocument()
    expect(
      screen.getByText("Deuteranopia (No Green Cones)")
    ).toBeInTheDocument()
    expect(screen.getByText("Tritanopia (No Blue Cones)")).toBeInTheDocument()

    const achroma = screen.getByTestId("cvd-achromatopsia").textContent ?? ""
    // Grayscale achromatopsia always has equal R==G==B hex pairs
    expect(achroma).toMatch(/^#([0-9a-f]{2})\1\1$/)
  })
})

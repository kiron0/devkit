import { fireEvent, render, screen } from "@testing-library/react"

import { GoldenRatioCalculator } from "@/components/tools/golden-ratio-calculator"

describe("GoldenRatioCalculator", () => {
  test("computes golden ratio layout split and CSS custom properties", () => {
    const { container } = render(<GoldenRatioCalculator />)

    expect(screen.getByText(/Major \(61.8%/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Base 24px" }))

    const preText = container.querySelector("pre")?.textContent ?? ""
    expect(preText).toContain("--phi-base: 24px;")
  })
})

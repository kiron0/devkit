import { fireEvent, render, screen } from "@testing-library/react"

import { PixelToRemCalculator } from "@/components/tools/pixel-to-rem-calculator"

describe("PixelToRemCalculator", () => {
  test("converts px <-> rem bidirectionally and recalculates when root font-size changes", () => {
    const { container } = render(<PixelToRemCalculator />)

    const rootInput = screen.getByLabelText("Root font-size (px)")
    const pxInput = screen.getByLabelText("Pixels (px)") as HTMLInputElement
    const remInput = screen.getByLabelText("Root EM (rem)") as HTMLInputElement

    fireEvent.change(pxInput, { target: { value: "32" } })
    expect(remInput.value).toBe("2")

    fireEvent.change(remInput, { target: { value: "1.5" } })
    expect(pxInput.value).toBe("24")

    fireEvent.change(rootInput, { target: { value: "10" } })
    expect(remInput.value).toBe("2.4")
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "font-size: 2.4rem"
    )
  })
})

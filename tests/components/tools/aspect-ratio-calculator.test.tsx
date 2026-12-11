import { fireEvent, render, screen } from "@testing-library/react"

import { AspectRatioCalculator } from "@/components/tools/aspect-ratio-calculator"

describe("AspectRatioCalculator", () => {
  test("simplifies aspect ratio, locks proportions when resizing, and emits CSS snippet", () => {
    const { container } = render(<AspectRatioCalculator />)

    expect(screen.getAllByText("16:9").length).toBeGreaterThan(0)
    const widthInput = screen.getByLabelText("Width (px)") as HTMLInputElement
    const heightInput = screen.getByLabelText("Height (px)") as HTMLInputElement

    // With Lock Ratio active on 16:9, resizing width to 1280 updates height to 720
    fireEvent.change(widthInput, { target: { value: "1280" } })
    expect(heightInput.value).toBe("720")
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "aspect-ratio: 16 / 9"
    )

    // Unlock and apply a square preset / custom unlocked resize
    fireEvent.click(screen.getByRole("button", { name: /4:3/i }))
    expect(screen.getAllByText("4:3").length).toBeGreaterThan(0)
    expect(widthInput.value).toBe("1600")
    expect(heightInput.value).toBe("1200")
  })
})

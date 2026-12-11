import { fireEvent, render, screen } from "@testing-library/react"

import { TemperatureConverter } from "@/components/tools/temperature-converter"

describe("TemperatureConverter", () => {
  test("converts C/F/K/R scales accurately and warns below absolute zero", () => {
    render(<TemperatureConverter />)

    const fromInput = screen.getByLabelText("From") as HTMLInputElement
    const toOutput = screen.getByLabelText("To") as HTMLInputElement

    expect(toOutput.value).toBe("212") // 100 C -> 212 F
    expect(screen.getByText("373.15")).toBeInTheDocument() // Kelvin card

    fireEvent.click(screen.getByRole("button", { name: "Water Freezing" }))
    expect(fromInput.value).toBe("0")
    expect(toOutput.value).toBe("32")

    fireEvent.change(fromInput, { target: { value: "-300" } })
    expect(
      screen.getByText(/Value is below absolute zero/i)
    ).toBeInTheDocument()
  })
})

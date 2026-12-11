import { fireEvent, render, screen } from "@testing-library/react"

import { WeightConverter } from "@/components/tools/weight-converter"

describe("WeightConverter", () => {
  test("converts kilograms to pounds and handles unit swaps and presets", () => {
    render(<WeightConverter />)

    const fromInput = screen.getByLabelText("From") as HTMLInputElement
    const toOutput = screen.getByLabelText("To") as HTMLInputElement

    fireEvent.change(fromInput, { target: { value: "10" } })
    expect(Number(toOutput.value)).toBeCloseTo(22.046226, 4)

    fireEvent.click(screen.getByRole("button", { name: "1 t" }))
    expect(screen.getByText("1000000")).toBeInTheDocument() // 1 t in grams card

    fireEvent.click(screen.getByRole("button", { name: "1 kg" }))
    fireEvent.click(screen.getByRole("button", { name: /Swap units/i }))
    expect(Number(toOutput.value)).toBeCloseTo(0.453592, 4) // 1 lb in kg
  })
})

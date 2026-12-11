import { fireEvent, render, screen } from "@testing-library/react"

import { UnitConverter } from "@/components/tools/unit-converter"

describe("UnitConverter", () => {
  test("converts length units accurately, swaps units, and switches category to Digital Storage", () => {
    render(<UnitConverter />)

    const fromInput = screen.getByLabelText("From") as HTMLInputElement
    const toOutput = screen.getByLabelText("To") as HTMLInputElement

    fireEvent.change(fromInput, { target: { value: "2500" } })
    expect(toOutput.value).toBe("2.5")

    fireEvent.click(screen.getByRole("button", { name: /Swap units/i }))
    expect(toOutput.value).toBe("2500000")

    fireEvent.click(screen.getByRole("button", { name: /Digital Storage/i }))
    fireEvent.change(fromInput, { target: { value: "8" } })
    expect(toOutput.value).toBe("1")
  })
})

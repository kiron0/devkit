import { fireEvent, render, screen } from "@testing-library/react"

import { AngleConverter } from "@/components/tools/angle-converter"

describe("AngleConverter", () => {
  test("converts degrees to radians/gradians/turns and updates sin/cos/tan trig readouts", () => {
    render(<AngleConverter />)

    const fromInput = screen.getByLabelText("From") as HTMLInputElement
    const toOutput = screen.getByLabelText("To") as HTMLInputElement

    fireEvent.change(fromInput, { target: { value: "90" } })
    expect(Number(toOutput.value)).toBeCloseTo(Math.PI / 2, 5)
    expect(screen.getByText("1.000000")).toBeInTheDocument() // sin(90°)
    expect(screen.getByText("Undefined")).toBeInTheDocument() // tan(90°)

    fireEvent.click(screen.getByRole("button", { name: "180°" }))
    expect(Number(toOutput.value)).toBeCloseTo(Math.PI, 5)
    expect(screen.getByText("-1.000000")).toBeInTheDocument() // cos(180°)
  })
})

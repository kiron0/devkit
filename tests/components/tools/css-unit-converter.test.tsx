import { fireEvent, render, screen } from "@testing-library/react"

import { CssUnitConverter } from "@/components/tools/css-unit-converter"

describe("CssUnitConverter", () => {
  test("converts CSS units across root font and viewport dimensions", () => {
    render(<CssUnitConverter />)

    const fromInput = screen.getByLabelText("From") as HTMLInputElement
    const toOutput = screen.getByLabelText("To") as HTMLInputElement

    expect(toOutput.value).toBe("1.5")

    fireEvent.change(screen.getByLabelText("Root Font (px)"), {
      target: { value: "12" },
    })
    expect(toOutput.value).toBe("2")

    fireEvent.change(fromInput, { target: { value: "144" } })
    expect(screen.getByText("10vw")).toBeInTheDocument()
    expect(screen.getByText("16vh")).toBeInTheDocument()
  })
})

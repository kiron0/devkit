import { fireEvent, render, screen } from "@testing-library/react"

import { TimeConverter } from "@/components/tools/time-converter"

describe("TimeConverter", () => {
  test("converts hours to minutes/seconds/days and swaps units cleanly", () => {
    render(<TimeConverter />)

    const fromInput = screen.getByLabelText("From") as HTMLInputElement
    const toOutput = screen.getByLabelText("To") as HTMLInputElement

    expect(toOutput.value).toBe("60")

    fireEvent.click(screen.getByRole("button", { name: "24 h" }))
    expect(toOutput.value).toBe("1440")
    expect(screen.getByText("86400")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Swap units/i }))
    fireEvent.change(fromInput, { target: { value: "120" } })
    expect(toOutput.value).toBe("2")
  })
})

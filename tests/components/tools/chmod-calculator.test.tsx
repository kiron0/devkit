import { fireEvent, render, screen } from "@testing-library/react"

import { ChmodCalculator } from "@/components/tools/chmod-calculator"

describe("ChmodCalculator", () => {
  test("converts bidirectionally between presets, octal modes, symbolic strings, and checkboxes", () => {
    render(<ChmodCalculator />)

    const octal = screen.getByLabelText("Octal Mode") as HTMLInputElement
    const symbolic = screen.getByLabelText(/Symbolic/i) as HTMLInputElement
    const cmd = screen.getByLabelText("Shell Command") as HTMLInputElement

    expect(octal.value).toBe("755")
    expect(symbolic.value).toBe("rwxr-xr-x")
    expect(cmd.value).toBe("chmod 755 filename")

    fireEvent.change(octal, { target: { value: "4750" } })
    expect(symbolic.value).toBe("rwsr-x---")
    expect(cmd.value).toBe("chmod 4750 filename")

    fireEvent.change(symbolic, { target: { value: "rw-r--r--" } })
    expect(octal.value).toBe("644")
    expect(
      (screen.getByLabelText("Binary Bits") as HTMLInputElement).value
    ).toBe("110 100 100")
  })
})

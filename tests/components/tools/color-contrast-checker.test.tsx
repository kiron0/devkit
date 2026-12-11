import { fireEvent, render, screen } from "@testing-library/react"

import { ColorContrastChecker } from "@/components/tools/color-contrast-checker"

describe("ColorContrastChecker", () => {
  test("computes WCAG 2.1 contrast ratio and AA/AAA pass-fail badges", () => {
    render(<ColorContrastChecker />)

    fireEvent.change(screen.getByLabelText("Foreground Text"), {
      target: { value: "#000000" },
    })
    fireEvent.change(screen.getByLabelText("Background Surface"), {
      target: { value: "#ffffff" },
    })

    expect(screen.getByTestId("wcag-ratio")).toHaveTextContent("21.00:1")
    expect(screen.getAllByText("Pass").length).toBe(4)

    fireEvent.change(screen.getByLabelText("Foreground Text"), {
      target: { value: "#dddddd" },
    })
    expect(screen.getAllByText("Fail").length).toBe(4)
  })
})

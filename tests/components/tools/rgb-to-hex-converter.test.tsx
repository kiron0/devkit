import { fireEvent, render, screen } from "@testing-library/react"

import { RgbToHexConverter } from "@/components/tools/rgb-to-hex-converter"

describe("RgbToHexConverter", () => {
  test("converts RGBA channels with clamping and opacity to HEX & CSS rgba", () => {
    render(<RgbToHexConverter />)

    expect(screen.getByTestId("hex-result")).toHaveTextContent("#2563eb")

    fireEvent.change(screen.getByLabelText("Red (0–255)"), {
      target: { value: "255" },
    })
    fireEvent.change(screen.getByLabelText("Green (0–255)"), {
      target: { value: "128" },
    })
    fireEvent.change(screen.getByLabelText("Blue (0–255)"), {
      target: { value: "0" },
    })
    expect(screen.getByTestId("hex-result")).toHaveTextContent("#ff8000")

    fireEvent.change(screen.getByLabelText("Alpha (0–1)"), {
      target: { value: "0.5" },
    })
    expect(screen.getByTestId("hex-result")).toHaveTextContent("#ff800080")
    expect(screen.getByText("rgba(255, 128, 0, 0.5)")).toBeInTheDocument()
  })
})

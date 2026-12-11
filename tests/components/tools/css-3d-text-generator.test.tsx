import { fireEvent, render, screen } from "@testing-library/react"

import { Css3dTextGenerator } from "@/components/tools/css-3d-text-generator"

describe("Css3dTextGenerator", () => {
  test("renders layered 3D text-shadow CSS and updates preview copy & layer count", () => {
    const { container } = render(<Css3dTextGenerator />)

    fireEvent.change(screen.getByLabelText("Preview Text"), {
      target: { value: "STACKED" },
    })
    fireEvent.change(screen.getByLabelText("Layers (1–24)"), {
      target: { value: "4" },
    })

    expect(screen.getByTestId("text-3d-preview")).toHaveTextContent("STACKED")
    const cssText = container.querySelector("pre")?.textContent ?? ""
    expect(cssText).toContain("text-shadow:")
    // 4 extrusion layers + 1 ambient shadow = 5 shadow entries separated by commas
    const shadowLine = cssText
      .split("\n")
      .find((l) => l.includes("text-shadow:")) ?? ""
    expect(shadowLine.match(/#1e3a8a/g)?.length).toBe(4)
  })
})

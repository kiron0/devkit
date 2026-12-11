import { fireEvent, render, screen } from "@testing-library/react"

import { computeDftMagnitudes } from "@/lib/tools/interactive-tools"
import { FourierTransformVisualizer } from "@/components/tools/fourier-transform-visualizer"

describe("FourierTransformVisualizer", () => {
  test("detects peak bin in DFT and renders SVG plots", () => {
    const n = 64
    const samples = Array.from({ length: n }, (_, t) =>
      Math.sin((2 * Math.PI * 4 * t) / n)
    )
    const bins = computeDftMagnitudes(samples, 16)
    expect(bins[4].magnitude).toBeCloseTo(1, 2)
    expect(bins[1].magnitude).toBeCloseTo(0, 2)

    render(<FourierTransformVisualizer />)
    expect(screen.getByLabelText("Waveform plot")).toBeInTheDocument()
    expect(screen.getByLabelText("Frequency spectrum")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Pure Sine" }))
    expect(screen.getByText("f=3 · A=1.00")).toBeInTheDocument()
  })
})

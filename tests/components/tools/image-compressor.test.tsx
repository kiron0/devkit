import { fireEvent, render, screen } from "@testing-library/react"

import { computeScaledDimensions } from "@/lib/tools/image-tools"
import { ImageCompressor } from "@/components/tools/image-compressor"

describe("ImageCompressor", () => {
  test("computes proportional scaled target dimensions and renders compression controls", () => {
    expect(computeScaledDimensions(1600, 1200, 800, 800)).toEqual({
      width: 800,
      height: 600,
    })

    render(<ImageCompressor />)

    expect(screen.getByText(/Target 640×400px/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("Max Width"), {
      target: { value: "320" },
    })
    expect(screen.getByText(/Target 320×200px/)).toBeInTheDocument()
  })
})

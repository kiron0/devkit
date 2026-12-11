import { fireEvent, render, screen } from "@testing-library/react"

import {
  extractImagePalette,
  paletteToCssVariables,
} from "@/lib/tools/media-analysis"
import { ImageColorPalette } from "@/components/tools/image-color-palette"

describe("ImageColorPalette & extractImagePalette", () => {
  test("quantizes dominant pixel colors into sorted swatches", () => {
    const pixels = new Uint8ClampedArray(100 * 4)
    for (let i = 0; i < 70; i++) {
      pixels[i * 4] = 37
      pixels[i * 4 + 1] = 99
      pixels[i * 4 + 2] = 235
      pixels[i * 4 + 3] = 255
    }
    for (let i = 70; i < 100; i++) {
      pixels[i * 4] = 249
      pixels[i * 4 + 1] = 115
      pixels[i * 4 + 2] = 22
      pixels[i * 4 + 3] = 255
    }

    const swatches = extractImagePalette(pixels, 4)
    expect(swatches[0].hex).toBe("#2563eb")
    expect(swatches[0].percent).toBeCloseTo(70, 0)
    expect(paletteToCssVariables(swatches)).toContain("--palette-1: #2563eb;")
  })

  test("renders extracted swatches and swatch count control", () => {
    render(<ImageColorPalette />)
    expect(screen.getByText("#0f172a")).toBeInTheDocument()
    expect(screen.getByText(/CSS Custom Properties/i)).toBeInTheDocument()
    fireEvent.click(
      screen.getByLabelText("Upload image for palette extraction")
    )
  })
})

import { render, screen } from "@testing-library/react"

import { analyzeImageSharpnessAndExposure } from "@/lib/tools/media-analysis"
import { ImageSharpnessNoiseAnalyzer } from "@/components/tools/image-sharpness-noise-analyzer"

describe("ImageSharpnessNoiseAnalyzer & analyzeImageSharpnessAndExposure", () => {
  test("distinguishes crisp checkerboard edges from flat frames", () => {
    const w = 16
    const h = 16
    const crisp = new Uint8ClampedArray(w * h * 4)
    const flat = new Uint8ClampedArray(w * h * 4)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4
        const val = (x + y) % 2 === 0 ? 255 : 0
        crisp[idx] = val
        crisp[idx + 1] = val
        crisp[idx + 2] = val
        crisp[idx + 3] = 255

        flat[idx] = 128
        flat[idx + 1] = 128
        flat[idx + 2] = 128
        flat[idx + 3] = 255
      }
    }

    const crispReport = analyzeImageSharpnessAndExposure(crisp, w, h)
    const flatReport = analyzeImageSharpnessAndExposure(flat, w, h)

    expect(crispReport.laplacianVariance).toBeGreaterThan(1000)
    expect(crispReport.focusRating).toBe("Crisp")
    expect(flatReport.laplacianVariance).toBe(0)
    expect(flatReport.focusRating).toBe("Soft / Blurry")
  })

  test("renders initial telemetry cards and focus rating badge", () => {
    render(<ImageSharpnessNoiseAnalyzer />)
    expect(screen.getByTestId("focus-rating").textContent).toContain("Crisp")
    expect(screen.getByText("Laplacian Edge Focus Map")).toBeInTheDocument()
  })
})

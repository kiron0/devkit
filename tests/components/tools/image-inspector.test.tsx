import { render, screen } from "@testing-library/react"

import {
  computePixelHistogram,
  inspectImageBinaryMetadata,
} from "@/lib/tools/media-analysis"
import { ImageInspector } from "@/components/tools/image-inspector"

function buildMinimalJpegWithExif(): Uint8Array {
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe1, 0x00, 0x22,
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00,
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
    0x01, 0x00,
    0x0f, 0x01, 0x02, 0x00, 0x04, 0x00, 0x00, 0x00, 0x43, 0x61, 0x6d, 0x00,
    0x00, 0x00, 0x00, 0x00,
    0xff, 0xc0, 0x00, 0x0b, 0x08, 0x01, 0x90, 0x03, 0x20, 0x03, 0x01, 0x11, 0x00,
    0xff, 0xd9,
  ])
}

describe("ImageInspector & inspectImageBinaryMetadata", () => {
  test("parses JPEG SOF0 dimensions and APP1 EXIF Make tag", () => {
    const meta = inspectImageBinaryMetadata(buildMinimalJpegWithExif())
    expect(meta.format).toBe("JPEG")
    expect(meta.width).toBe(800)
    expect(meta.height).toBe(400)
    expect(meta.hasExif).toBe(true)
    expect(meta.exifTags).toContainEqual({ tag: "Make", value: "Cam" })
  })

  test("computes pixel luminance histogram and renders default PNG inspection", () => {
    const hist = computePixelHistogram(
      new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]),
      8
    )
    expect(hist.meanLuminance).toBe(128)
    expect(hist.hasTransparency).toBe(false)

    render(<ImageInspector />)
    expect(screen.getByText("1200 × 630")).toBeInTheDocument()
    expect(screen.getByText("72 × 72")).toBeInTheDocument()
  })
})

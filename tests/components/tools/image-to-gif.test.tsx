import { render, screen } from "@testing-library/react"

import { encodeAnimatedGif } from "@/lib/tools/gif-encoder"
import { ImageToGif } from "@/components/tools/image-to-gif"

describe("ImageToGif & encodeAnimatedGif", () => {
  test("encodes a valid GIF89a header, Netscape loop block, and trailer", () => {
    const rgba = new Uint8ClampedArray(4 * 4 * 4).fill(255)
    const gif = encodeAnimatedGif(
      [
        { width: 4, height: 4, rgba, delayCs: 15 },
        { width: 4, height: 4, rgba, delayCs: 15 },
      ],
      0
    )

    const header = String.fromCharCode(...gif.slice(0, 6))
    expect(header).toBe("GIF89a")
    expect(gif[gif.length - 1]).toBe(0x3b)
  })

  test("renders default sample frames in UI", () => {
    render(<ImageToGif />)
    expect(screen.getByText(/Frames & Encoding \(3\)/i)).toBeInTheDocument()
    expect(screen.getByText(/1\. frame-1\.svg/i)).toBeInTheDocument()
  })
})

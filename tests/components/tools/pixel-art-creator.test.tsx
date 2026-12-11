import { fireEvent, render, screen } from "@testing-library/react"

import { PixelArtCreator } from "@/components/tools/pixel-art-creator"

describe("PixelArtCreator", () => {
  test("paints pixels on pointer down and clears canvas", () => {
    render(<PixelArtCreator />)

    const pixelZero = screen.getByRole("button", { name: "Pixel 0" })
    fireEvent.pointerDown(pixelZero)
    expect(pixelZero).toHaveStyle({ backgroundColor: "rgb(59, 130, 246)" })

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(pixelZero.style.backgroundColor).toBe("transparent")
  })
})

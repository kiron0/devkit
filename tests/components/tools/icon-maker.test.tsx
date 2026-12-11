import { fireEvent, render, screen } from "@testing-library/react"

import { buildIcnsBinary, buildIcoBinary } from "@/lib/tools/image-tools"
import { IconMaker } from "@/components/tools/icon-maker"

describe("IconMaker", () => {
  test("renders multi-size app icon previews and produces valid ICO & Apple ICNS containers", () => {
    render(<IconMaker />)

    expect(screen.getByAltText("App icon 16px")).toBeInTheDocument()
    expect(screen.getByAltText("App icon 512px")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Monogram"), {
      target: { value: "DK" },
    })
    const preview = screen.getByAltText("App icon 64px") as HTMLImageElement
    expect(decodeURIComponent(preview.src)).toContain(">DK<")

    const ico = buildIcoBinary([
      { width: 16, height: 16, pngBytes: new Uint8Array([9, 8, 7]) },
    ])
    expect(Array.from(ico.slice(0, 4))).toEqual([0, 0, 1, 0])

    const icns = buildIcnsBinary([
      { osType: "ic07", pngBytes: new Uint8Array([1, 2, 3, 4]) },
    ])
    expect(String.fromCharCode(...icns.slice(0, 4))).toBe("icns")
    expect(String.fromCharCode(...icns.slice(8, 12))).toBe("ic07")
  })
})

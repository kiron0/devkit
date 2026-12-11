import { fireEvent, render, screen } from "@testing-library/react"

import { buildIcoBinary } from "@/lib/tools/image-tools"
import { FaviconGenerator } from "@/components/tools/favicon-generator"

describe("FaviconGenerator", () => {
  test("generates SVG favicon previews, HTML manifest snippets, and valid Windows ICO headers", () => {
    const { container } = render(<FaviconGenerator />)

    expect(screen.getByAltText("Favicon 32px")).toBeInTheDocument()
    expect(screen.getByAltText("Favicon 128px")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("App Name"), {
      target: { value: "Rutsync" },
    })
    const codeBlocks = Array.from(container.querySelectorAll("pre"))
      .map((n) => n.textContent ?? "")
      .join("\n")
    expect(codeBlocks).toContain("Rutsync")
    expect(codeBlocks).toContain('rel="apple-touch-icon"')

    // Binary ICO header check: 00 00 01 00 + count 01 00
    const ico = buildIcoBinary([
      { width: 32, height: 32, pngBytes: new Uint8Array([1, 2, 3]) },
    ])
    expect(Array.from(ico.slice(0, 6))).toEqual([0, 0, 1, 0, 1, 0])
  })
})

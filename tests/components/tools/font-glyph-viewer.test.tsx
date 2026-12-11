import { fireEvent, render, screen } from "@testing-library/react"

import { FontGlyphViewer } from "@/components/tools/font-glyph-viewer"

describe("FontGlyphViewer", () => {
  test("filters Unicode glyphs by hex codepoint and shows HTML/CSS/JS escape representations", () => {
    render(<FontGlyphViewer />)

    fireEvent.change(screen.getByLabelText("Filter glyphs"), {
      target: { value: "2192" },
    })

    expect(screen.getByText("1 glyphs")).toBeInTheDocument()
    expect(screen.getByTestId("glyph-inspector-char")).toHaveTextContent("→")
    expect(screen.getByText("&#x2192;")).toBeInTheDocument()
    expect(screen.getByText("\\u{2192}")).toBeInTheDocument()
  })
})

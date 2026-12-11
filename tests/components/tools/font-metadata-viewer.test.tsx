import { render, screen } from "@testing-library/react"

import { FontMetadataViewer } from "@/components/tools/font-metadata-viewer"

describe("FontMetadataViewer", () => {
  test("parses SFNT head, maxp, and name binary tables accurately", () => {
    render(<FontMetadataViewer />)

    expect(screen.getByText("DevKit Sans")).toBeInTheDocument()
    expect(screen.getByText("DevKitSans-Regular")).toBeInTheDocument()
    expect(screen.getByText("1000")).toBeInTheDocument() // unitsPerEm
    expect(screen.getByText("248")).toBeInTheDocument() // numGlyphs
    expect(screen.getByText("SFNT Tables (3)")).toBeInTheDocument()
  })
})

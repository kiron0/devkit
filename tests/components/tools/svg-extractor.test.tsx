import { fireEvent, render, screen } from "@testing-library/react"

import { SvgExtractor } from "@/components/tools/svg-extractor"

describe("SvgExtractor", () => {
  test("extracts inline SVGs and deduplicates visually equivalent blocks by default", () => {
    render(<SvgExtractor />)

    expect(screen.getByTestId("svge-count")).toHaveTextContent("2 unique SVGs")

    fireEvent.click(screen.getByLabelText(/Deduplicate Identical SVGs/i))
    expect(screen.getByTestId("svge-count")).toHaveTextContent("3 unique SVGs")
  })
})

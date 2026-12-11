import { fireEvent, render, screen } from "@testing-library/react"

import { FontPairingSuggestions } from "@/components/tools/font-pairing-suggestions"

describe("FontPairingSuggestions", () => {
  test("filters curated font pairings by search query and switches to Custom Pairing", () => {
    render(<FontPairingSuggestions />)

    const search = screen.getByPlaceholderText("Search font pairings...")
    fireEvent.change(search, { target: { value: "Classic" } })

    expect(screen.getAllByText(/Classic Serif/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Playfair Display/i).length).toBeGreaterThan(0)

    const customTab = screen.getByRole("tab", { name: /Custom Pairing/i })
    fireEvent.mouseDown(customTab)
    fireEvent.click(customTab)
    expect(screen.getByText(/Create Custom Pairing/i)).toBeInTheDocument()
  })
})

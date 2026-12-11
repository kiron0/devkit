import { fireEvent, render, screen } from "@testing-library/react"

import { CSSCursorViewer } from "@/components/tools/css-cursor-viewer"

describe("CSSCursorViewer", () => {
  test("filters cursors by search query and updates live preview on selection", () => {
    render(<CSSCursorViewer />)

    const search = screen.getByPlaceholderText("Search cursor types...")
    fireEvent.change(search, { target: { value: "crosshair" } })

    expect(screen.getByText("1 cursor found")).toBeInTheDocument()
    fireEvent.click(screen.getByText("crosshair"))
    expect(screen.getAllByText(/cursor:\s*crosshair;/i).length).toBeGreaterThan(
      0
    )

    fireEvent.change(search, { target: { value: "no-such-cursor-xyz" } })
    expect(
      screen.getByText("No cursors found matching your search criteria.")
    ).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { JsonSizeExplorer } from "@/components/tools/json-size-explorer"

describe("JsonSizeExplorer", () => {
  test("computes UTF-8 byte weights per JSON key and flags invalid JSON", () => {
    render(<JsonSizeExplorer />)

    expect(screen.getByText(/Minified Total: \d+ B/i)).toBeInTheDocument()
    expect(screen.getAllByText(/^payload/).length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText(/^payload\.description/)).toBeInTheDocument()

    const textarea = screen.getByPlaceholderText("Paste JSON document...")
    fireEvent.change(textarea, { target: { value: "{ bad json" } })
    expect(
      screen.getByText(/Expected property name|Unexpected token|in JSON/i)
    ).toBeInTheDocument()
  })
})

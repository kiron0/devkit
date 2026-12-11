import { fireEvent, render, screen } from "@testing-library/react"

import { HTTPStatusLookup } from "@/components/tools/http-status-lookup"

describe("HTTPStatusLookup", () => {
  test("filters statuses by code and name and handles empty search", () => {
    render(<HTTPStatusLookup />)

    const search = screen.getByPlaceholderText(
      "Search by code, name, or description..."
    )

    fireEvent.change(search, { target: { value: "404" } })
    expect(screen.getByText("Not Found")).toBeInTheDocument()
    expect(screen.queryByText("Internal Server Error")).not.toBeInTheDocument()

    fireEvent.change(search, { target: { value: "Bad Gateway" } })
    expect(screen.getByText("502")).toBeInTheDocument()

    fireEvent.change(search, { target: { value: "zzzz-no-match" } })
    expect(
      screen.getByText("No status codes found matching your search criteria.")
    ).toBeInTheDocument()
  })
})

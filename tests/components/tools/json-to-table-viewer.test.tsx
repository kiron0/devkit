import { fireEvent, render, screen } from "@testing-library/react"

import { JsonToTableViewer } from "@/components/tools/json-to-table-viewer"

describe("JsonToTableViewer", () => {
  test("flattens nested JSON keys into table columns, filters rows, and exports CSV", () => {
    render(<JsonToTableViewer />)

    expect(screen.getByText("meta.role")).toBeInTheDocument()
    expect(screen.getByText("Table (3 rows)")).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText("Filter rows..."), {
      target: { value: "Designer" },
    })
    expect(screen.getByText("Table (1 row)")).toBeInTheDocument()
    expect(screen.getByText("Bob")).toBeInTheDocument()

    const createUrlSpy = vi.spyOn(URL, "createObjectURL")
    fireEvent.click(screen.getByRole("button", { name: /Export CSV/i }))
    expect(createUrlSpy).toHaveBeenCalledTimes(1)
  })
})

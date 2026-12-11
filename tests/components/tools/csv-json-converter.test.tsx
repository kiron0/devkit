import { fireEvent, render, screen } from "@testing-library/react"

import { CsvJsonConverter } from "@/components/tools/csv-json-converter"

describe("CsvJsonConverter", () => {
  test("converts valid CSV to formatted JSON and back to CSV", () => {
    render(<CsvJsonConverter />)

    const csvArea = screen.getByPlaceholderText(
      /name,age/
    ) as HTMLTextAreaElement
    const jsonArea = screen.getByPlaceholderText(
      /\[\{"name":"Alice"/
    ) as HTMLTextAreaElement

    fireEvent.change(csvArea, {
      target: { value: "name,role\nAlice,Engineer\nBob,Designer" },
    })
    fireEvent.click(screen.getByRole("button", { name: /CSV → JSON/i }))

    const parsed = JSON.parse(jsonArea.value)
    expect(parsed).toEqual([
      { name: "Alice", role: "Engineer" },
      { name: "Bob", role: "Designer" },
    ])

    fireEvent.change(csvArea, { target: { value: "" } })
    fireEvent.click(screen.getByRole("button", { name: /JSON → CSV/i }))
    expect(csvArea.value).toBe("name,role\nAlice,Engineer\nBob,Designer")
  })

  test("shows validation errors for mismatched CSV columns and malformed JSON", () => {
    render(<CsvJsonConverter />)

    const csvArea = screen.getByPlaceholderText(/name,age/)
    const jsonArea = screen.getByPlaceholderText(/\[\{"name":"Alice"/)

    fireEvent.change(csvArea, { target: { value: "a,b\n1,2,3" } })
    fireEvent.click(screen.getByRole("button", { name: /CSV → JSON/i }))
    expect(
      screen.getByText(/Row 2 has 3 columns, expected 2/i)
    ).toBeInTheDocument()

    fireEvent.change(jsonArea, { target: { value: "{bad" } })
    fireEvent.click(screen.getByRole("button", { name: /JSON → CSV/i }))
    expect(screen.getByText("Malformed JSON")).toBeInTheDocument()
  })
})

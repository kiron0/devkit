import { fireEvent, render, screen } from "@testing-library/react"

import { TimestampConverter } from "@/components/tools/timestamp-converter"

describe("TimestampConverter", () => {
  test("converts Unix seconds, milliseconds, and ISO 8601 strings", () => {
    render(<TimestampConverter />)

    const input = screen.getByPlaceholderText("1704067200")
    fireEvent.change(input, { target: { value: "1704067200" } })

    expect(screen.getByText("✓ Valid")).toBeInTheDocument()
    expect(
      screen.getAllByText("2024-01-01T00:00:00.000Z").length
    ).toBeGreaterThan(0)
    expect(screen.getAllByText("1704067200000").length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole("button", { name: /^Milliseconds$/i }))
    const msInput = screen.getByPlaceholderText("1704067200000")
    fireEvent.change(msInput, { target: { value: "1704067200000" } })
    expect(screen.getAllByText("1704067200").length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole("button", { name: /ISO 8601/i }))
    const isoInput = screen.getByPlaceholderText("2024-01-01T00:00:00.000Z")
    fireEvent.change(isoInput, {
      target: { value: "2024-06-15T12:00:00.000Z" },
    })
    expect(screen.getAllByText("1718452800").length).toBeGreaterThan(0)
  })

  test("marks invalid timestamps as invalid", () => {
    render(<TimestampConverter />)

    const input = screen.getByPlaceholderText("1704067200")
    fireEvent.change(input, { target: { value: "not-a-timestamp" } })
    expect(screen.getByText("✗ Invalid")).toBeInTheDocument()
  })
})

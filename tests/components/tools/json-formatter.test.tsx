import { fireEvent, render, screen } from "@testing-library/react"

import { JsonFormatter } from "@/components/tools/json-formatter"

describe("JsonFormatter", () => {
  test("formats JSON automatically on input change", () => {
    const { container } = render(<JsonFormatter />)

    const input = screen.getByPlaceholderText("Paste your JSON data here...")
    fireEvent.change(input, {
      target: { value: '{"b":2,"a":{"x":1}}' },
    })

    expect(screen.getByText("Valid")).toBeInTheDocument()
    const formatted = container.querySelector("pre")?.textContent ?? ""
    expect(formatted).toContain('"b": 2')
    expect(formatted).toContain('"x": 1')
  })

  test("shows validation errors and warnings in Validation tab", () => {
    render(<JsonFormatter />)

    const input = screen.getByPlaceholderText("Paste your JSON data here...")
    fireEvent.change(input, { target: { value: "{invalid json" } })

    expect(screen.getByText("Invalid")).toBeInTheDocument()

    const validationTab = screen.getByRole("tab", { name: /Validation/i })
    fireEvent.mouseDown(validationTab)
    fireEvent.click(validationTab)
    expect(screen.getByText("Validation Results")).toBeInTheDocument()
    expect(screen.getByText("Data has errors")).toBeInTheDocument()
    expect(screen.getByText(/Invalid JSON/i)).toBeInTheDocument()
  })

  test("handles empty object warning and download/copy availability", () => {
    render(<JsonFormatter />)

    const input = screen.getByPlaceholderText("Paste your JSON data here...")
    fireEvent.change(input, { target: { value: "{}" } })

    expect(screen.getByText("Valid")).toBeInTheDocument()
    const copyBtn = screen.getByRole("button", { name: /^Copy$/i })
    expect(copyBtn).not.toBeDisabled()
    fireEvent.click(copyBtn)
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("{}")
  })
})

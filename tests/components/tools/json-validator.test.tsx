import { fireEvent, render, screen } from "@testing-library/react"

import { JsonValidator } from "@/components/tools/json-validator"

describe("JsonValidator", () => {
  test("validates JSON, supports Minify & Format controls, and reports syntax errors", () => {
    render(<JsonValidator />)

    expect(screen.getByText("Valid JSON")).toBeInTheDocument()
    const textarea = screen.getByPlaceholderText(
      /Paste JSON payload/i
    ) as HTMLTextAreaElement

    fireEvent.click(screen.getByRole("button", { name: /^Minify$/i }))
    expect(textarea.value).toBe(
      '{"service":"devkit","version":"2.0.0","features":["validators","formatters"]}'
    )

    fireEvent.click(screen.getByRole("button", { name: /^Format$/i }))
    expect(textarea.value).toContain('\n  "service": "devkit"')

    fireEvent.change(textarea, { target: { value: '{"a": 1,}' } })
    expect(screen.getByText("Invalid JSON")).toBeInTheDocument()
  })
})

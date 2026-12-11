import { fireEvent, render, screen } from "@testing-library/react"

import { JsonToTypescript } from "@/components/tools/json-to-typescript"

describe("JsonToTypescript", () => {
  test("generates nested TypeScript interfaces from JSON", () => {
    const { container } = render(<JsonToTypescript />)

    const input = screen.getByPlaceholderText('{"name": "Alice", "age": 30}')
    fireEvent.change(input, {
      target: {
        value:
          '{"id":1,"name":"Alice","active":true,"profile":{"role":"admin"},"tags":["ts"]}',
      },
    })

    fireEvent.click(screen.getByRole("button", { name: /^Convert$/i }))

    expect(screen.getByText("Converted")).toBeInTheDocument()
    const tsCode = container.querySelector("pre")?.textContent ?? ""
    expect(tsCode).toContain("interface RootProfile")
    expect(tsCode).toContain("role: string;")
    expect(tsCode).toContain("tags: string[];")
  })

  test("flags invalid JSON and supports sample & clear actions", () => {
    render(<JsonToTypescript />)

    const input = screen.getByPlaceholderText(
      '{"name": "Alice", "age": 30}'
    ) as HTMLTextAreaElement
    fireEvent.change(input, { target: { value: "{bad" } })
    fireEvent.click(screen.getByRole("button", { name: /^Convert$/i }))
    expect(screen.getByText("Invalid JSON")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Sample/i }))
    expect(input.value).toContain("John Doe")

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(input.value).toBe("")
  })
})

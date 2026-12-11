import { fireEvent, render, screen } from "@testing-library/react"

import { JsonKeyCounter } from "@/components/tools/json-key-counter"

describe("JsonKeyCounter", () => {
  test("recursively counts total keys, unique keys, nesting depth, and filters frequency list", () => {
    render(<JsonKeyCounter />)

    // Sample has users, 2x(id, name, active) = 6, meta, total => total 9, unique 6, depth 4
    expect(screen.getByTestId("total-keys")).toHaveTextContent("9")
    expect(screen.getByTestId("unique-keys")).toHaveTextContent("6")
    expect(screen.getByTestId("max-depth")).toHaveTextContent("4")

    fireEvent.change(screen.getByPlaceholderText("Filter key names..."), {
      target: { value: "active" },
    })
    expect(screen.getByText("active")).toBeInTheDocument()
    expect(screen.queryByText("meta")).not.toBeInTheDocument()
  })
})

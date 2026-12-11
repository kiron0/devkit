import { fireEvent, render, screen } from "@testing-library/react"

import { JsonMinifier } from "@/components/tools/json-minifier"

describe("JsonMinifier", () => {
  test("minifies JSON, sorts keys when toggled, and reports syntax errors", () => {
    const { container } = render(<JsonMinifier />)

    expect(container.querySelector("pre")?.textContent ?? "").toBe(
      '{"zeta":true,"alpha":[1,2,3],"nested":{"b":"two","a":"one"}}'
    )

    fireEvent.click(screen.getByLabelText("Sort Keys"))
    expect(container.querySelector("pre")?.textContent ?? "").toBe(
      '{"alpha":[1,2,3],"nested":{"a":"one","b":"two"},"zeta":true}'
    )

    fireEvent.change(screen.getByPlaceholderText(/Paste JSON/i), {
      target: { value: "{ bad json" },
    })
    expect(
      screen.getByText(/Expected property name|Unexpected token|in JSON/i)
    ).toBeInTheDocument()
  })
})

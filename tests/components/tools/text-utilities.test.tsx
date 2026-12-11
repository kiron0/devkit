import { fireEvent, render, screen } from "@testing-library/react"

import { TextUtilities } from "@/components/tools/text-utilities"

describe("TextUtilities", () => {
  test("computes word/character counts and transforms case & lines", () => {
    render(<TextUtilities />)

    const input = screen.getByPlaceholderText(
      "Enter or paste your text here..."
    )
    fireEvent.change(input, { target: { value: "hello world test" } })

    expect(screen.getByText("16")).toBeInTheDocument() // characters
    expect(screen.getByText("14")).toBeInTheDocument() // chars no spaces
    expect(screen.getAllByText("3").length).toBeGreaterThan(0) // words

    fireEvent.click(screen.getByRole("button", { name: /UPPERCASE/i }))
    expect(screen.getByDisplayValue("HELLO WORLD TEST")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /snake_case/i }))
    expect(screen.getByDisplayValue("hello_world_test")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /kebab-case/i }))
    expect(screen.getByDisplayValue("hello-world-test")).toBeInTheDocument()
  })
})

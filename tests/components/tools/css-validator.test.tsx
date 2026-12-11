import { fireEvent, render, screen } from "@testing-library/react"

import { CssValidator } from "@/components/tools/css-validator"

describe("CssValidator", () => {
  test("validates clean CSS and reports unclosed braces, missing semicolons, and unknown properties", () => {
    render(<CssValidator />)

    expect(screen.getByText("Valid CSS")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Error Sample/i }))
    expect(screen.getByText(/Error\(s\)/i)).toBeInTheDocument()
    expect(screen.getByText(/unclosed '\{' brace/i)).toBeInTheDocument()
    expect(screen.getByText(/Missing semicolon ';'/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Unrecognized CSS property "colr"/i)
    ).toBeInTheDocument()
  })
})

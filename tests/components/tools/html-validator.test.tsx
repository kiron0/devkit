import { fireEvent, render, screen } from "@testing-library/react"

import { HtmlValidator } from "@/components/tools/html-validator"

describe("HtmlValidator", () => {
  test("validates clean HTML and flags duplicate IDs, unclosed tags, and missing alt attributes", () => {
    render(<HtmlValidator />)

    expect(screen.getByText("Valid HTML")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Broken Sample/i }))
    expect(screen.getByText(/Unclosed tag <span>/i)).toBeInTheDocument()
    expect(screen.getByText(/Duplicate id="dup"/i)).toBeInTheDocument()
    expect(screen.getByText(/missing an alt attribute/i)).toBeInTheDocument()
  })
})

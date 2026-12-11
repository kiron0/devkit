import { fireEvent, render, screen } from "@testing-library/react"

import { XmlValidator } from "@/components/tools/xml-validator"

describe("XmlValidator", () => {
  test("validates XML and catches unquoted attributes, unescaped '&', mismatched tags, and multiple roots", () => {
    render(<XmlValidator />)

    expect(screen.getByText("Valid XML")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Broken Sample/i }))
    expect(
      screen.getByText(/Unquoted attribute value inside <item>/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Unescaped '&'/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Mismatched closing tag <\/wrong>/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Multiple root elements/i)).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { InvoiceGenerator } from "@/components/tools/invoice-generator"

describe("InvoiceGenerator", () => {
  test("calculates invoice subtotal, tax, and adds line items", () => {
    render(<InvoiceGenerator />)

    expect(screen.getByText("$1580.00")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Add Line Item/i }))
    expect(screen.getByDisplayValue("New Service")).toBeInTheDocument()
    expect(screen.getByText("$1680.00")).toBeInTheDocument()
  })
})

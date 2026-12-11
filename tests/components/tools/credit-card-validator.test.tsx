import { fireEvent, render, screen } from "@testing-library/react"

import { CreditCardValidator } from "@/components/tools/credit-card-validator"

describe("CreditCardValidator", () => {
  test("runs Luhn checksum and BIN network detection across card networks", () => {
    render(<CreditCardValidator />)

    expect(screen.getByText("Valid Card Number")).toBeInTheDocument()
    expect(screen.getByTestId("cc-network")).toHaveTextContent("Visa")

    fireEvent.click(screen.getByRole("button", { name: "Amex Test" }))
    expect(screen.getByTestId("cc-network")).toHaveTextContent(
      "American Express"
    )
    expect(screen.getByText("Valid Card Number")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Invalid Checksum" }))
    expect(screen.getByText("Invalid Card Number")).toBeInTheDocument()
  })
})

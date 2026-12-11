import { fireEvent, render, screen } from "@testing-library/react"

import { EmailValidator } from "@/components/tools/email-validator"

describe("EmailValidator", () => {
  test("validates emails line-by-line and identifies typos, disposable domains, role accounts, and subaddresses", () => {
    render(<EmailValidator />)

    expect(screen.getByText("Valid: 4 / 5")).toBeInTheDocument()
    expect(
      screen.getByText(/Did you mean bob@gmail\.com\?/i)
    ).toBeInTheDocument()
    expect(screen.getByText("Disposable")).toBeInTheDocument()
    expect(screen.getByText("Role Account")).toBeInTheDocument()
    expect(screen.getByText("+Subaddress")).toBeInTheDocument()

    const textarea = screen.getByPlaceholderText(/Enter one or more emails/i)
    fireEvent.change(textarea, { target: { value: "invalid-no-at" } })
    expect(screen.getByText("Valid: 0 / 1")).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { PasswordStrengthChecker } from "@/components/tools/password-strength-checker"

describe("PasswordStrengthChecker", () => {
  test("penalizes weak predictable passwords and scores high-entropy passwords strongly", () => {
    render(<PasswordStrengthChecker />)

    const input = screen.getByLabelText("Password to Evaluate")
    fireEvent.change(input, { target: { value: "password123" } })

    expect(screen.getByText(/^(Very Weak|Weak) \(/)).toBeInTheDocument()
    expect(
      screen.getByText(/Contains common predictable pattern/i)
    ).toBeInTheDocument()

    fireEvent.change(input, { target: { value: "X9#mK2$pLq7@vR4!zT8&wN" } })
    expect(screen.getByText(/Very Strong/)).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: /Generate Strong Password/i })
    )
    expect((input as HTMLInputElement).value.length).toBe(20)
  })
})

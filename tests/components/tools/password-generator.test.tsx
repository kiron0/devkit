import { fireEvent, render, screen } from "@testing-library/react"

import { PasswordGenerator } from "@/components/tools/password-generator"

describe("PasswordGenerator", () => {
  test("generates an initial password, hides/reveals it on toggle, and regenerates", () => {
    const { container } = render(<PasswordGenerator />)

    const pwInput = container.querySelector(
      "input[readonly]"
    ) as HTMLInputElement
    expect(pwInput).not.toBeNull()
    expect(pwInput.type).toBe("text")
    expect(pwInput.value.length).toBeGreaterThanOrEqual(8)

    // Toggle visibility button (starts with EyeOff icon because showPassword defaults to true)
    const buttons = Array.from(container.querySelectorAll("button"))
    const toggleBtn = buttons.find((b) =>
      b.querySelector('[data-icon="eye-off"]')
    ) as HTMLButtonElement
    fireEvent.click(toggleBtn)
    expect(pwInput.type).toBe("password")

    expect(screen.getByText("Password Strength")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /^Generate$/i }))
    expect(pwInput.value.length).toBeGreaterThanOrEqual(8)
  })
})

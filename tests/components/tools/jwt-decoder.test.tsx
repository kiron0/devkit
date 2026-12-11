import { fireEvent, render, screen } from "@testing-library/react"

import { JwtDecoder } from "@/components/tools/jwt-decoder"

describe("JwtDecoder", () => {
  test("decodes sample and custom JWT tokens into Header and Payload JSON", () => {
    render(<JwtDecoder />)

    fireEvent.click(screen.getByRole("button", { name: /Sample/i }))

    expect(screen.getByText("Looks valid")).toBeInTheDocument()
    const areas = screen.getAllByRole("textbox") as HTMLTextAreaElement[]
    expect(areas[1].value).toContain('"alg": "HS256"')
    expect(areas[2].value).toContain('"name": "John Doe"')
    expect(areas[2].value).toContain('"role": "user"')
  })

  test("rejects malformed JWT tokens and clears input", () => {
    render(<JwtDecoder />)

    const jwtInput = screen.getByPlaceholderText(
      "eyJhbGciOi..."
    ) as HTMLTextAreaElement
    fireEvent.change(jwtInput, { target: { value: "not-a-jwt" } })
    expect(screen.getByText("Invalid structure")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(jwtInput.value).toBe("")
  })
})

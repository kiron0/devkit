import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { HashGenerator } from "@/components/tools/hash-generator"

describe("HashGenerator", () => {
  test("computes accurate SHA-1 and SHA-256 digests for known vectors", async () => {
    render(<HashGenerator />)

    const input = screen.getByPlaceholderText(
      "Enter text to generate hashes..."
    )
    fireEvent.change(input, { target: { value: "hello" } })

    await waitFor(() => {
      // SHA-256("hello")
      expect(
        screen.getAllByText(
          "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
        ).length
      ).toBeGreaterThan(0)
    })

    // SHA-1("hello")
    expect(
      screen.getAllByText("aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d").length
    ).toBeGreaterThan(0)
  })

  test("loads sample data and clears generated hashes", async () => {
    render(<HashGenerator />)

    fireEvent.click(screen.getByRole("button", { name: /Sample Data/i }))
    await waitFor(() => {
      expect(screen.getAllByText("SHA256").length).toBeGreaterThan(0)
    })

    fireEvent.click(screen.getAllByRole("button", { name: /^Clear$/i })[0])
    expect(
      screen.getByText("Enter text and select algorithms to generate hashes")
    ).toBeInTheDocument()
  })
})

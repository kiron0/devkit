import { fireEvent, render, screen } from "@testing-library/react"

import { AsciiArtTextGenerator } from "@/components/tools/ascii-art-text-generator"

describe("AsciiArtTextGenerator", () => {
  test("renders ASCII art across font styles and clears cleanly", () => {
    render(<AsciiArtTextGenerator />)

    const output = screen.getByTestId("ascii-art-output")
    expect(output.textContent).toContain("█")
    expect(output.textContent?.split("\n").length).toBe(5)

    // Switch to Banner (#) font
    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: "Banner (#)" }))
    expect(screen.getByTestId("ascii-art-output").textContent).toContain("#")

    // Switch to Mini font (3 rows)
    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: "Mini" }))
    expect(
      screen.getByTestId("ascii-art-output").textContent?.split("\n").length
    ).toBe(3)

    fireEvent.click(screen.getByRole("button", { name: /^Clear$/i }))
    expect(
      screen.getByText(/Enter text above to generate ASCII art/i)
    ).toBeInTheDocument()
  })
})

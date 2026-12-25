import { fireEvent, render, screen } from "@testing-library/react"

import { SemverCalculator } from "@/components/tools/semver-calculator"

describe("SemverCalculator", () => {
  test("bumps SemVer prereleases/majors, compares precedence, and evaluates caret/tilde/union ranges", () => {
    render(<SemverCalculator />)

    expect(screen.getByTestId("sv-cmp-result")).toHaveTextContent(
      "Greater than"
    )
    expect(screen.getByText("Out of Range")).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText(/Include prereleases/))
    expect(screen.getByText("Satisfies Range")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "+Prerelease" }))
    expect(
      (screen.getByLabelText("SemVer String") as HTMLInputElement).value
    ).toBe("2.4.1-beta.2")

    fireEvent.click(screen.getByRole("button", { name: "+Major" }))
    expect(
      (screen.getByLabelText("SemVer String") as HTMLInputElement).value
    ).toBe("3.0.0")
    expect(screen.getByText("Out of Range")).toBeInTheDocument()
  })
})

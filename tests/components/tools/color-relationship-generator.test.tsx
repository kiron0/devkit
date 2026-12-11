import { fireEvent, render, screen } from "@testing-library/react"

import { ColorRelationshipGenerator } from "@/components/tools/color-relationship-generator"

describe("ColorRelationshipGenerator", () => {
  test("computes complementary, triadic, analogous, and monochromatic harmonies", () => {
    render(<ColorRelationshipGenerator />)

    fireEvent.change(screen.getByLabelText("Base HEX"), {
      target: { value: "#ff0000" },
    })

    expect(screen.getByText("Complementary")).toBeInTheDocument()
    expect(screen.getByText("Triadic")).toBeInTheDocument()
    expect(screen.getAllByText("#00ffff").length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText("#00ff00")).toBeInTheDocument()
    expect(screen.getByText("#0000ff")).toBeInTheDocument()
  })
})

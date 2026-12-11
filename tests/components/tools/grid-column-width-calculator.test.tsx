import { fireEvent, render, screen } from "@testing-library/react"

import { GridColumnWidthCalculator } from "@/components/tools/grid-column-width-calculator"

describe("GridColumnWidthCalculator", () => {
  test("calculates usable width, single column width, spans, and CSS Grid snippet", () => {
    const { container } = render(<GridColumnWidthCalculator />)

    fireEvent.change(screen.getByLabelText("Container Width (px)"), {
      target: { value: "1000" },
    })
    fireEvent.change(screen.getByLabelText("Columns"), {
      target: { value: "4" },
    })
    fireEvent.change(screen.getByLabelText("Gutter / Gap (px)"), {
      target: { value: "20" },
    })
    fireEvent.change(screen.getByLabelText("Side Margin (px)"), {
      target: { value: "20" },
    })

    // Usable: 1000 - 40 = 960; total gutter = 3*20 = 60; 1 col = (960-60)/4 = 225px
    expect(screen.getAllByText("960px").length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText("60px")).toBeInTheDocument()
    expect(screen.getAllByText("225px").length).toBeGreaterThanOrEqual(2)
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "grid-template-columns: repeat(4, minmax(0, 1fr));"
    )
  })
})

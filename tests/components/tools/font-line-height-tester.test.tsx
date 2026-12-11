import { fireEvent, render, screen } from "@testing-library/react"

import { FontLineHeightTester } from "@/components/tools/font-line-height-tester"

describe("FontLineHeightTester", () => {
  test("evaluates pixel baseline rhythm and flags WCAG 1.4.12 violation below 1.5", () => {
    const { container } = render(<FontLineHeightTester />)

    expect(screen.getByText("WCAG 1.4.12 Pass")).toBeInTheDocument()
    expect(screen.getByText("Measure: optimal")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Line Height"), {
      target: { value: "1.2" },
    })
    expect(screen.getByText("Too Tight (< 1.5)")).toBeInTheDocument()
    expect(screen.getByText("19.2px leading")).toBeInTheDocument()
    expect(container.querySelector("pre")?.textContent).toContain(
      "line-height: 1.2;"
    )
  })
})

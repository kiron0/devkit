import { fireEvent, render, screen } from "@testing-library/react"

import { LineSpaceCounter } from "@/components/tools/line-space-counter"

describe("LineSpaceCounter", () => {
  test("counts total lines, blank lines, spaces, tabs, and detects dominant indentation", () => {
    render(<LineSpaceCounter />)

    const input = screen.getByPlaceholderText(
      /Paste code or text to inspect line counts/i
    )
    fireEvent.change(input, {
      target: { value: "  line one\n\n\tline two" },
    })

    expect(screen.getAllByText("3").length).toBeGreaterThan(0) // total lines & spaces
    expect(screen.getAllByText("2").length).toBeGreaterThanOrEqual(2) // non-empty lines & newlines
    expect(screen.getAllByText("1").length).toBeGreaterThanOrEqual(2) // blank lines & tabs
    expect(screen.getByText(/Indent:\s*Mixed/i)).toBeInTheDocument()

    fireEvent.change(input, { target: { value: "  a\n  b" } })
    expect(screen.getByText(/Indent:\s*Spaces/i)).toBeInTheDocument()
  })
})

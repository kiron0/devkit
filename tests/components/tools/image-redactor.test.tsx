import { fireEvent, render, screen } from "@testing-library/react"

import { ImageRedactor } from "@/components/tools/image-redactor"

describe("ImageRedactor", () => {
  test("adds, undoes, and clears redaction regions on the canvas", () => {
    render(<ImageRedactor />)
    expect(screen.getByText("1 redaction regions")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Add Region" }))
    expect(screen.getByText("2 redaction regions")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    expect(screen.getByText("1 redaction regions")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Clear Boxes" }))
    expect(screen.getByText("0 redaction regions")).toBeInTheDocument()
  })
})

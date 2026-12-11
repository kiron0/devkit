import { fireEvent, render, screen } from "@testing-library/react"

import { SideBySideDiffViewer } from "@/components/tools/side-by-side-diff-viewer"

describe("SideBySideDiffViewer", () => {
  test("computes added/removed line counts and respects Ignore Case toggle", () => {
    render(<SideBySideDiffViewer />)

    // Default sample has port: 3000 -> port: 8080 (+logging: verbose) => +2 added, -1 removed
    expect(screen.getByText("+2 added")).toBeInTheDocument()
    expect(screen.getByText("-1 removed")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Original left text"), {
      target: { value: "Hello World" },
    })
    fireEvent.change(screen.getByLabelText("Modified right text"), {
      target: { value: "hello world" },
    })
    expect(screen.getByText("+1 added")).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText("Ignore Case"))
    expect(screen.getByText("+0 added")).toBeInTheDocument()
    expect(screen.getByText("-0 removed")).toBeInTheDocument()
  })
})

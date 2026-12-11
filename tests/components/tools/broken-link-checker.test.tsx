import { fireEvent, render, screen } from "@testing-library/react"

import { BrokenLinkChecker } from "@/components/tools/broken-link-checker"

describe("BrokenLinkChecker", () => {
  test("detects placeholder '#', javascript:, malformed links, and insecure HTTP target='_blank' anchors", () => {
    render(<BrokenLinkChecker />)

    expect(screen.getByText("Broken: 3")).toBeInTheDocument()
    expect(screen.getByText("Warnings: 1")).toBeInTheDocument()
    expect(screen.getByText(/Placeholder '#' anchor href/i)).toBeInTheDocument()
    expect(
      screen.getByText(
        /Missing rel="noopener"|target="_blank" missing rel="noopener"/i
      )
    ).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText(/Paste HTML <a> tags/i), {
      target: { value: "https://example.org/valid\n/docs" },
    })
    expect(screen.getByText("Broken: 0")).toBeInTheDocument()
  })
})

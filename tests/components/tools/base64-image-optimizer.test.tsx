import { fireEvent, render, screen } from "@testing-library/react"

import { Base64ImageOptimizer } from "@/components/tools/base64-image-optimizer"

describe("Base64ImageOptimizer", () => {
  test("shrinks SVG data URLs via metadata stripping and UTF-8 encoding with live savings badge", () => {
    render(<Base64ImageOptimizer />)

    const output = screen.getByLabelText(
      "Optimized Data URL"
    ) as HTMLTextAreaElement
    expect(output.value).toMatch(/^data:image\/svg\+xml;utf8,/)
    expect(output.value).not.toContain("sample%20logo")
    expect(screen.getByTestId("b64-opt-badge").textContent).toMatch(/% saved/)

    fireEvent.click(screen.getByRole("button", { name: /Keep Base64 URI/i }))
    expect(output.value).toMatch(/^data:image\/svg\+xml;base64,/)
  })
})

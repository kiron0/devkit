import { fireEvent, render, screen } from "@testing-library/react"

import { FontFallbackTester } from "@/components/tools/font-fallback-tester"

describe("FontFallbackTester", () => {
  test("toggles fallback simulation and generates @font-face size/ascent metric overrides", () => {
    const { container } = render(<FontFallbackTester />)

    expect(screen.getByText(/Primary Active: Inter/)).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText(/Simulate Load Failure/i))
    expect(screen.getByText(/Fallback Active: Arial/)).toBeInTheDocument()
    expect(screen.getByTestId("fallback-stage").style.fontFamily).toContain(
      "Arial"
    )

    fireEvent.change(screen.getByLabelText("size-adjust (%)"), {
      target: { value: "105" },
    })
    const css = container.querySelector("pre")?.textContent ?? ""
    expect(css).toContain("size-adjust: 105%;")
    expect(css).toContain("ascent-override: 90%;")
  })
})

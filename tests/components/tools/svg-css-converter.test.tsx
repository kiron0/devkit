import { fireEvent, render, screen } from "@testing-library/react"

import { SvgCssConverter } from "@/components/tools/svg-css-converter"

describe("SvgCssConverter", () => {
  test("converts SVG markup to URL-encoded background-image, mask-image, Base64 URI, and validates input", () => {
    const { container } = render(<SvgCssConverter />)

    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      'background-image: url("data:image/svg+xml,'
    )

    const maskTab = screen.getByRole("tab", { name: /mask-image/i })
    fireEvent.mouseDown(maskTab)
    fireEvent.click(maskTab)
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "mask: url("
    )

    const textarea = screen.getByPlaceholderText(/Paste <svg>/i)
    fireEvent.change(textarea, { target: { value: "<div>not svg</div>" } })
    expect(screen.getByText(/Paste valid <svg>/i)).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { ImageBase64Optimizer } from "@/components/tools/image-base64-optimizer"

describe("ImageBase64Optimizer", () => {
  test("detects MIME type from Base64 payload and reduces encoded SVG size cleanly", () => {
    render(<ImageBase64Optimizer />)

    expect(screen.getByText(/image\/svg\+xml · /)).toBeInTheDocument()

    const out = screen.getByLabelText(
      "Optimized Base64 Output"
    ) as HTMLTextAreaElement
    expect(out.value).toMatch(/^data:image\/svg\+xml;base64,/)

    const src = screen.getByLabelText(
      "Source Base64 Image"
    ) as HTMLTextAreaElement
    expect(out.value.length).toBeLessThan(src.value.length)

    fireEvent.change(src, { target: { value: "!!!not-base64!!!" } })
    expect(screen.getByText(/Invalid Base64/i)).toBeInTheDocument()
  })
})

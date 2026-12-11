import { fireEvent, render, screen } from "@testing-library/react"

import { Base64ImageConverter } from "@/components/tools/base64-image-converter"

describe("Base64ImageConverter", () => {
  test("detects PNG and SVG magic bytes accurately even from headerless Base64 strings", () => {
    render(<Base64ImageConverter />)

    expect(screen.getByTestId("b64-mime")).toHaveTextContent("image/png (PNG)")

    const svgRawB64 = btoa(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>'
    )
    fireEvent.change(screen.getByLabelText("Base64 Input"), {
      target: { value: svgRawB64 },
    })

    expect(screen.getByTestId("b64-mime")).toHaveTextContent(
      "image/svg+xml (SVG)"
    )
    expect(
      (screen.getByAltText("Decoded image") as HTMLImageElement).src
    ).toContain("data:image/svg+xml;base64,")
  })
})

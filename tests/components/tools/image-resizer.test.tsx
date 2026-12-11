import { fireEvent, render, screen } from "@testing-library/react"

import { ImageResizer } from "@/components/tools/image-resizer"

describe("ImageResizer", () => {
  test("locks aspect ratio when changing width and applies preset dimensions", () => {
    render(<ImageResizer />)

    const widthInput = screen.getByLabelText("Width (px)") as HTMLInputElement
    const heightInput = screen.getByLabelText("Height (px)") as HTMLInputElement
    expect(widthInput.value).toBe("800")
    expect(heightInput.value).toBe("500")

    fireEvent.change(widthInput, { target: { value: "400" } })
    expect(heightInput.value).toBe("250")

    fireEvent.click(screen.getByRole("button", { name: "1080×1080 (Square)" }))
    expect(widthInput.value).toBe("1080")
    expect(heightInput.value).toBe("1080")
  })
})

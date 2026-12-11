import { fireEvent, render, screen } from "@testing-library/react"

import { ImageRotator } from "@/components/tools/image-rotator"

describe("ImageRotator", () => {
  test("updates rotation angle and horizontal/vertical flip badges", () => {
    render(<ImageRotator />)

    fireEvent.click(screen.getByRole("button", { name: "+90°" }))
    expect(screen.getByText("90°")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Flip H/i }))
    expect(screen.getByText("Flip H: Yes")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Flip V/i }))
    expect(screen.getByText("Flip V: Yes")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(screen.getByText("0°")).toBeInTheDocument()
  })
})

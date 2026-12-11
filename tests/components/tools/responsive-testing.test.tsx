import { fireEvent, render, screen } from "@testing-library/react"

import { ResponsiveTestingTool } from "@/components/tools/responsive-testing"

describe("ResponsiveTestingTool", () => {
  test("loads URL with https prefix, switches orientation, and supports custom viewport sizes", () => {
    render(<ResponsiveTestingTool />)

    const urlInput = screen.getByPlaceholderText("https://example.com")
    fireEvent.change(urlInput, { target: { value: "devkit.example.com" } })
    fireEvent.click(screen.getByRole("button", { name: /^Load$/i }))

    const iframe = screen.getByTitle("Website Preview") as HTMLIFrameElement
    expect(iframe.src).toBe("https://devkit.example.com/")
    expect(screen.getByText("https://devkit.example.com")).toBeInTheDocument()

    // Toggle orientation
    fireEvent.click(screen.getByRole("button", { name: /Portrait|Landscape/i }))
    expect(screen.getAllByText(/Portrait|Landscape/i).length).toBeGreaterThan(0)

    // Select Custom device preset
    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: /Custom Dimensions/i }))

    const widthInput = screen.getByLabelText("Width (px)")
    const heightInput = screen.getByLabelText("Height (px)")
    fireEvent.change(widthInput, { target: { value: "640" } })
    fireEvent.change(heightInput, { target: { value: "900" } })

    // Orientation was toggled to Landscape, so width & height swap in getCurrentDimensions()
    expect(screen.getByText("900 x 640")).toBeInTheDocument()
  })
})

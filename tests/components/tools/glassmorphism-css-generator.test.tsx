import { fireEvent, render, screen } from "@testing-library/react"

import { GlassmorphismCssGenerator } from "@/components/tools/glassmorphism-css-generator"

describe("GlassmorphismCssGenerator", () => {
  test("updates backdrop-filter CSS and Tailwind output from blur and opacity controls", () => {
    const { container } = render(<GlassmorphismCssGenerator />)

    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "backdrop-filter: blur(14px) saturate(160%);"
    )

    fireEvent.change(screen.getByLabelText("Blur (px)"), {
      target: { value: "24" },
    })
    fireEvent.change(screen.getByLabelText("Background Opacity (0–1)"), {
      target: { value: "0.35" },
    })

    const cssText = container.querySelector("pre")?.textContent ?? ""
    expect(cssText).toContain("backdrop-filter: blur(24px) saturate(160%);")
    expect(cssText).toContain("rgba(255, 255, 255, 0.35)")
    expect(screen.getByText(/backdrop-blur-\[24px\]/)).toBeInTheDocument()
  })
})

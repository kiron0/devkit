import { fireEvent, render, screen } from "@testing-library/react"

import { LogoGenerator } from "@/components/tools/logo-generator"

describe("LogoGenerator", () => {
  test("updates SVG source live when editing monogram and shape", () => {
    const { container } = render(<LogoGenerator />)

    const textInput = screen.getByLabelText("Monogram / Title")
    fireEvent.change(textInput, { target: { value: "AI" } })

    const codeText = container.querySelector("pre")?.textContent ?? ""
    expect(codeText).toContain("<svg")
    expect(codeText).toContain(">AI</text>")
  })
})

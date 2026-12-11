import { fireEvent, render, screen } from "@testing-library/react"

import { CssToScssSassConverter } from "@/components/tools/css-to-scss-sass-converter"

describe("CssToScssSassConverter", () => {
  test("converts flat CSS into nested SCSS and indented Sass with optional color variable extraction", () => {
    const { container } = render(<CssToScssSassConverter />)

    const scssWithVars = container.querySelector("pre")?.textContent ?? ""
    expect(scssWithVars).toContain("$color-")
    expect(scssWithVars).toContain(".card {")
    expect(scssWithVars).toContain("&:hover {")
    expect(scssWithVars).toContain(".card-title {")

    fireEvent.click(screen.getByLabelText(/Extract Color Variables/i))
    const scssNoVars = container.querySelector("pre")?.textContent ?? ""
    expect(scssNoVars).not.toContain("$color-")
    expect(scssNoVars).toContain("#2563eb")

    const sassTab = screen.getByRole("tab", { name: /Sass \(Indented\)/i })
    fireEvent.mouseDown(sassTab)
    fireEvent.click(sassTab)
    const sassOut = container.querySelector("pre")?.textContent ?? ""
    expect(sassOut).toContain(".card\n")
    expect(sassOut).toContain("&:hover\n")
    expect(sassOut).not.toContain(";\n")
  })
})

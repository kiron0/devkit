import { fireEvent, render, screen } from "@testing-library/react"

import { CopyrightGenerator } from "@/components/tools/copyright-code-generator"

describe("CopyrightGenerator", () => {
  test("updates preview and generated HTML code when author and text change", () => {
    const { container } = render(<CopyrightGenerator />)

    const authorInput = screen.getByLabelText("Author/Company Name")
    fireEvent.change(authorInput, { target: { value: "Acme Engineering" } })

    const codeText = container.querySelector("pre")?.textContent ?? ""
    expect(codeText).toContain("Acme Engineering")
    expect(codeText).toContain("All rights reserved")
  })

  test("applies templates from Templates tab", () => {
    const { container } = render(<CopyrightGenerator />)

    const templatesTab = screen.getByRole("tab", { name: /Templates/i })
    fireEvent.mouseDown(templatesTab)
    fireEvent.click(templatesTab)

    fireEvent.click(screen.getByText("MIT License Style"))
    const genTab = screen.getByRole("tab", { name: /Generator/i })
    fireEvent.mouseDown(genTab)
    fireEvent.click(genTab)

    const codeText = container.querySelector("pre")?.textContent ?? ""
    expect(codeText).toContain("Licensed under the MIT License")
  })
})

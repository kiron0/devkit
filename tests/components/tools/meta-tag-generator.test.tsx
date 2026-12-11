import { fireEvent, render, screen } from "@testing-library/react"

import { MetaTagGenerator } from "@/components/tools/meta-tag-generator"

describe("MetaTagGenerator", () => {
  test("generates HTML and meta tags reflecting user inputs", () => {
    const { container } = render(<MetaTagGenerator />)

    fireEvent.change(screen.getByLabelText("Page Title"), {
      target: { value: "DevKit Studio" },
    })
    fireEvent.change(screen.getByLabelText("Meta Description"), {
      target: { value: "Fast browser utilities for engineers" },
    })

    const previewTab = screen.getByRole("tab", { name: /^Preview$/i })
    fireEvent.mouseDown(previewTab)
    fireEvent.click(previewTab)

    const codeBlocks = Array.from(container.querySelectorAll("pre")).map(
      (el) => el.textContent ?? ""
    )
    const combined = codeBlocks.join("\n")
    expect(combined).toContain("<title>DevKit Studio</title>")
    expect(combined).toContain('content="Fast browser utilities for engineers"')
  })
})

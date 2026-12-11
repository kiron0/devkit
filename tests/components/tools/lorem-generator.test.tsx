import { fireEvent, render, screen } from "@testing-library/react"

import { LoremGenerator } from "@/components/tools/lorem-generator"

describe("LoremGenerator", () => {
  test("generates Lorem Ipsum paragraphs and toggles HTML output format", () => {
    const { container } = render(<LoremGenerator />)

    const output = container.querySelector("textarea") as HTMLTextAreaElement
    expect(output.value.startsWith("Lorem ipsum dolor sit amet,")).toBe(true)
    expect(output.value.split("\n\n").length).toBe(3)

    // Toggle "Start with Lorem ipsum" off
    fireEvent.click(screen.getByRole("switch"))
    expect(output.value.startsWith("Lorem ipsum dolor sit amet,")).toBe(false)

    // Switch format to HTML
    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: "HTML" }))
    expect(output.value).toContain("<p>")
    expect(output.value).toContain("</p>")

    const beforeRegen = output.value
    fireEvent.click(screen.getByRole("button", { name: /Regenerate/i }))
    expect(output.value).not.toBe(beforeRegen)
  })
})

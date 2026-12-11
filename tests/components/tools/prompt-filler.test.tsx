import { fireEvent, render, screen } from "@testing-library/react"

import { PromptFiller } from "@/components/tools/prompt-filler"

describe("PromptFiller", () => {
  test("extracts [variable] placeholders and updates preview when filled", () => {
    render(<PromptFiller />)

    const templateArea = screen.getByPlaceholderText(
      /Enter your prompt template here/i
    )
    fireEvent.change(templateArea, {
      target: { value: "Review [language] code for [focus]" },
    })

    const langInput = screen.getByPlaceholderText("Enter language")
    const focusInput = screen.getByPlaceholderText("Enter focus")

    fireEvent.change(langInput, { target: { value: "TypeScript" } })
    fireEvent.change(focusInput, { target: { value: "memory leaks" } })

    expect(screen.getAllByText(/TypeScript/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/memory leaks/).length).toBeGreaterThan(0)
  })

  test("loads built-in template when badge clicked", () => {
    render(<PromptFiller />)

    fireEvent.click(screen.getAllByText("AI Blog Post")[0])
    const templateArea = screen.getByPlaceholderText(
      /Enter your prompt template here/i
    ) as HTMLTextAreaElement
    expect(templateArea.value).toContain("[topic]")
  })
})

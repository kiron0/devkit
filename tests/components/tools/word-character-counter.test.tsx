import { fireEvent, render, screen } from "@testing-library/react"

import { WordCharacterCounter } from "@/components/tools/word-character-counter"

describe("WordCharacterCounter", () => {
  test("counts words, characters, sentences, paragraphs, and unique words accurately", () => {
    render(<WordCharacterCounter />)

    const input = screen.getByPlaceholderText(
      /Paste or type your text to analyze word and character statistics/i
    )
    fireEvent.change(input, {
      target: {
        value: "Alpha beta alpha!\n\nGamma delta?",
      },
    })

    expect(screen.getByText("5")).toBeInTheDocument() // words
    expect(screen.getByText("31")).toBeInTheDocument() // chars with spaces
    expect(screen.getByText("26")).toBeInTheDocument() // chars without spaces
    expect(screen.getAllByText("2").length).toBeGreaterThanOrEqual(2) // 2 sentences & 2 paragraphs
    expect(screen.getByText("4")).toBeInTheDocument() // 4 unique words
    expect(screen.getByText("alpha")).toBeInTheDocument()
    expect(screen.getByText(/2x/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /^Sample$/i }))
    expect((input as HTMLTextAreaElement).value).toContain(
      "Developer productivity"
    )

    fireEvent.click(screen.getByRole("button", { name: /^Clear$/i }))
    expect((input as HTMLTextAreaElement).value).toBe("")
  })
})

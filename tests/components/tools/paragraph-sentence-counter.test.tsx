import { fireEvent, render, screen } from "@testing-library/react"

import { ParagraphSentenceCounter } from "@/components/tools/paragraph-sentence-counter"

describe("ParagraphSentenceCounter", () => {
  test("counts paragraphs, sentences, averages, and longest/shortest sentences", () => {
    render(<ParagraphSentenceCounter />)

    const input = screen.getByPlaceholderText(/Paste paragraphs and sentences/i)
    fireEvent.change(input, {
      target: {
        value:
          "Short one. This sentence contains several clear words inside it.\n\nSecond paragraph!",
      },
    })

    // 2 paragraphs, 3 sentences, 12 words -> avg 4 words/sent, 1.5 sent/para
    expect(screen.getByText("1.5")).toBeInTheDocument()
    expect(screen.getByText("Longest Sentence (8 words)")).toBeInTheDocument()
    expect(screen.getAllByText(/Shortest Sentence \(2 words\)/).length).toBe(1)
  })
})

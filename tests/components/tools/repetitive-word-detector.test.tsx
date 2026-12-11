import { fireEvent, render, screen } from "@testing-library/react"

import { analyzeRepetitiveWords } from "@/lib/tools/writing-analysis"
import { RepetitiveWordDetector } from "@/components/tools/repetitive-word-detector"

describe("RepetitiveWordDetector & analyzeRepetitiveWords", () => {
  test("detects doubled adjacent words and close echoes", () => {
    const res = analyzeRepetitiveWords(
      "The cache stores cache entries in the the memory pool.",
      15
    )
    expect(res.doubledWords).toHaveLength(1)
    expect(res.doubledWords[0].word).toBe("the")
    expect(res.proximityEchoes.some((e) => e.word === "cache")).toBe(true)
  })

  test("updates echoes when changing sample", () => {
    render(<RepetitiveWordDetector />)
    expect(screen.getByText(/the the \(#/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Varied Prose" }))
    expect(screen.getByText(/0 doubled words/)).toBeInTheDocument()
  })
})

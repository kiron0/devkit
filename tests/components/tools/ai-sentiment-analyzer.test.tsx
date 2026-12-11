import { fireEvent, render, screen } from "@testing-library/react"

import { AiSentimentAnalyzer } from "@/components/tools/ai-sentiment-analyzer"

describe("AiSentimentAnalyzer", () => {
  test("scores positive, negative, and negated clauses with per-sentence sentiment badges", () => {
    render(<AiSentimentAnalyzer />)

    expect(screen.getByTestId("sentiment-label")).toHaveTextContent(/Positive/)

    fireEvent.click(
      screen.getByRole("button", { name: "Negative Bug Report" })
    )
    expect(screen.getByTestId("sentiment-label")).toHaveTextContent(/Negative/)

    fireEvent.click(screen.getByRole("button", { name: "Mixed / Negation" }))
    expect(screen.getByText("+ not bad")).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { AiTextSummarizer } from "@/components/tools/ai-text-summarizer"

describe("AiTextSummarizer", () => {
  test("extracts top TF-IDF scored sentences in paragraph and bullet modes while tracking compression", () => {
    render(<AiTextSummarizer />)

    const output = screen.getByLabelText(
      "Summary Output"
    ) as HTMLTextAreaElement
    expect(output.value.length).toBeGreaterThan(20)
    expect(screen.getByTestId("sum-stats").textContent).toMatch(/% shorter/)

    fireEvent.click(screen.getByRole("button", { name: "Bullet Points" }))
    expect(output.value).toContain("• ")

    fireEvent.change(screen.getByLabelText("Key Sentences"), {
      target: { value: "1" },
    })
    expect(output.value.split("\n")).toHaveLength(1)
  })
})

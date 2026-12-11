import { fireEvent, render, screen } from "@testing-library/react"

import { TextToSpeech } from "@/components/tools/text-to-speech"

describe("TextToSpeech", () => {
  test("renders speech input and clear button cleanly even without speechSynthesis", () => {
    render(<TextToSpeech />)

    const textarea = screen.getByPlaceholderText(
      /Type or paste text/i
    ) as HTMLTextAreaElement
    expect(textarea.value.length).toBeGreaterThan(10)

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(textarea.value).toBe("")
  })
})

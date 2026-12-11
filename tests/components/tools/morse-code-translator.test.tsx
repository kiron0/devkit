import { act, fireEvent, render, screen } from "@testing-library/react"

import { MorseCodeTranslator } from "@/components/tools/morse-code-translator"

describe("MorseCodeTranslator", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test("encodes text to Morse code and decodes Morse back to text", () => {
    render(<MorseCodeTranslator />)

    const input = screen.getByLabelText("Plain Text") as HTMLTextAreaElement
    fireEvent.change(input, { target: { value: "SOS" } })

    act(() => {
      vi.advanceTimersByTime(350)
    })

    const output = screen.getByLabelText("Morse Code") as HTMLTextAreaElement
    expect(output.value).toBe("... --- ...")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    act(() => {
      vi.advanceTimersByTime(350)
    })

    const decoded = screen.getByLabelText("Plain Text") as HTMLTextAreaElement
    expect(decoded.value).toBe("SOS")
  })

  test("clears both input and output", () => {
    render(<MorseCodeTranslator />)

    fireEvent.click(screen.getByRole("button", { name: /Clear All/i }))
    const input = screen.getByLabelText("Plain Text") as HTMLTextAreaElement
    expect(input.value).toBe("")
  })
})

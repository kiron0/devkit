import { fireEvent, render, screen } from "@testing-library/react"

import { WhitespaceCleaner } from "@/components/tools/whitespace-cleaner"

describe("WhitespaceCleaner", () => {
  test("strips extra spaces, zero-width chars, blank lines, and tabs", () => {
    render(<WhitespaceCleaner />)

    const output = screen.getByPlaceholderText(
      "Cleaned text will appear here..."
    ) as HTMLTextAreaElement
    expect(output.value).toBe("Hello world!\nSecond line")
    expect(screen.getByText(/Removed:\s*\d+\s*chars/i)).toBeInTheDocument()

    // Toggle "Remove blank lines" off and verify blank line returns
    const input = screen.getByPlaceholderText(
      /Paste text containing extra whitespace/i
    )
    fireEvent.change(input, { target: { value: "  a   b  \n\n  c  " } })
    expect(output.value).toBe("a b\nc")

    fireEvent.click(screen.getByLabelText("Remove blank lines"))
    expect(output.value).toBe("a b\n\nc")
  })
})

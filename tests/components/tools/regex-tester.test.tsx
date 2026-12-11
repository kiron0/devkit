import { act, fireEvent, render, screen } from "@testing-library/react"

import { RegexTesterAdvanced } from "@/components/tools/regex-tester"
import { RegexTesterCompact } from "@/components/tools/regex-tester/regex-tester-compact"

describe("RegexTesterAdvanced and RegexTesterCompact", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test("RegexTesterAdvanced matches patterns, computes analysis, and handles invalid syntax", () => {
    render(<RegexTesterAdvanced />)

    const patternInput = screen.getByPlaceholderText(
      "Enter your regex pattern..."
    )
    const testStringInput = screen.getByPlaceholderText(
      "Enter text to test against..."
    )

    fireEvent.change(patternInput, { target: { value: "\\d+" } })
    fireEvent.change(testStringInput, {
      target: { value: "Order 42 shipped in 3 boxes" },
    })

    act(() => {
      vi.advanceTimersByTime(350)
    })

    expect(screen.getByText(/Analysis & Explanation/i)).toBeInTheDocument()
    expect(screen.getByText(/matches any digit/i)).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("matches")).toBeInTheDocument()

    fireEvent.change(patternInput, { target: { value: "[unclosed" } })
    act(() => {
      vi.advanceTimersByTime(350)
    })
    expect(screen.getByText(/Error:/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /^Clear$/i }))
    expect((patternInput as HTMLInputElement).value).toBe("")
  })

  test("RegexTesterCompact loads sample patterns and shows match results", () => {
    const { container } = render(<RegexTesterCompact />)

    fireEvent.click(screen.getByRole("button", { name: /Email addresses/i }))
    act(() => {
      vi.advanceTimersByTime(550)
    })

    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("matches")).toBeInTheDocument()
    const marks = Array.from(container.querySelectorAll("mark")).map(
      (m) => m.textContent
    )
    expect(marks).toEqual(["billing@acme-cloud.io", "ops@company.org"])
  })
})

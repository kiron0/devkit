import { fireEvent, render, screen } from "@testing-library/react"

import { ZIndexConflictChecker } from "@/components/tools/z-index-conflict-checker"

describe("ZIndexConflictChecker", () => {
  test("detects duplicate z-index collisions, extreme values, and Tailwind utilities", () => {
    render(<ZIndexConflictChecker />)

    // Default sample has duplicate z-index 50 and extreme 9999
    expect(screen.getByText(/2 rules share z-index 50/i)).toBeInTheDocument()
    expect(screen.getByText(/High magic z-index \(9999\)/i)).toBeInTheDocument()

    const textarea = screen.getByPlaceholderText(
      /Paste CSS rules or Tailwind markup/i
    )
    fireEvent.change(textarea, {
      target: { value: '<div class="z-10"></div><div class="z-[10]"></div>' },
    })

    expect(screen.getByText(/2 rules share z-index 10/i)).toBeInTheDocument()
    expect(screen.getAllByText("z: 10").length).toBe(2)
  })
})

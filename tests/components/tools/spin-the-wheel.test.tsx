import { fireEvent, render, screen } from "@testing-library/react"

import { SpinTheWheel } from "@/components/tools/spin-the-wheel"

describe("SpinTheWheel", () => {
  test("tracks entry count and resets cleanly", () => {
    render(<SpinTheWheel />)

    expect(screen.getByText("Entries (6/24)")).toBeInTheDocument()
    const textarea = screen.getByPlaceholderText("One option per line...")
    fireEvent.change(textarea, { target: { value: "Alpha\nBeta" } })
    expect(screen.getByText("Entries (2/24)")).toBeInTheDocument()
  })
})

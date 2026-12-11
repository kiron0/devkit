import { fireEvent, render, screen } from "@testing-library/react"

import { CountdownTimer } from "@/components/tools/countdown-timer"

describe("CountdownTimer", () => {
  test("updates preset countdown duration and switches to stopwatch", () => {
    render(<CountdownTimer />)

    expect(screen.getByText("05:00")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "10 min" }))
    expect(screen.getByText("10:00")).toBeInTheDocument()

    const swTab = screen.getByRole("tab", { name: "Stopwatch" })
    fireEvent.mouseDown(swTab)
    fireEvent.click(swTab)
    expect(screen.getByText("00:00.00")).toBeInTheDocument()
  })
})

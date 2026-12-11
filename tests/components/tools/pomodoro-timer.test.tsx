import { act, fireEvent, render, screen } from "@testing-library/react"

import { PomodoroTimer } from "@/components/tools/pomodoro-timer"

describe("PomodoroTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test("counts down focus timer, supports custom minutes, pauses, resets, and skips phase", () => {
    render(<PomodoroTimer />)

    expect(screen.getByTestId("pomodoro-display")).toHaveTextContent("25:00")

    const focusInput = screen.getByLabelText("Focus Minutes")
    fireEvent.change(focusInput, { target: { value: "1" } })
    expect(screen.getByTestId("pomodoro-display")).toHaveTextContent("01:00")

    fireEvent.click(screen.getByRole("button", { name: /^Start$/i }))
    expect(screen.getByText("Running")).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByTestId("pomodoro-display")).toHaveTextContent("00:55")

    fireEvent.click(screen.getByRole("button", { name: /^Pause$/i }))
    expect(screen.getByText("Paused")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /^Reset$/i }))
    expect(screen.getByTestId("pomodoro-display")).toHaveTextContent("01:00")

    fireEvent.click(screen.getByRole("button", { name: /Next Phase/i }))
    expect(screen.getByText("Sessions: 1")).toBeInTheDocument()
    expect(screen.getByTestId("pomodoro-display")).toHaveTextContent("05:00")
  })
})

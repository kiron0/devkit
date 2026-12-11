import { fireEvent, render, screen } from "@testing-library/react"

import { CronCalculator } from "@/components/tools/cron-calculator"

describe("CronCalculator", () => {
  test("applies presets, updates human description, and resets expression", () => {
    render(<CronCalculator />)

    expect(screen.getByText("* * * * *")).toBeInTheDocument()
    expect(screen.getAllByText("Every minute").length).toBeGreaterThanOrEqual(2)

    fireEvent.click(screen.getByRole("button", { name: /Weekdays at 9 AM/i }))
    expect(screen.getByText("0 9 * * 1-5")).toBeInTheDocument()
    expect(screen.getByText("Weekdays at 09:00")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Every 5 minutes/i }))
    expect(screen.getByText("*/5 * * * *")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Reset/i }))
    expect(screen.getByText("* * * * *")).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { calculateSavingsGoal } from "@/lib/tools/finance-math"
import { SavingsGoalCalculator } from "@/components/tools/savings-goal-calculator"

describe("SavingsGoalCalculator", () => {
  test("computes required monthly deposit accurately", () => {
    const zeroRate = calculateSavingsGoal({
      targetAmount: 12000,
      initialSavings: 0,
      annualRatePercent: 0,
      months: 12,
    })
    expect(zeroRate.requiredMonthlyDeposit).toBe(1000)

    render(<SavingsGoalCalculator />)
    fireEvent.click(screen.getByRole("button", { name: "12 months" }))
    expect(
      screen.getByText("12 months", { selector: "span,div" })
    ).toBeInTheDocument()
  })
})

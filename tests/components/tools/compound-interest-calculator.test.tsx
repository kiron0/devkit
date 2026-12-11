import { fireEvent, render, screen } from "@testing-library/react"

import { calculateCompoundInterest } from "@/lib/tools/finance-math"
import { CompoundInterestCalculator } from "@/components/tools/compound-interest-calculator"

describe("CompoundInterestCalculator", () => {
  test("computes accurate compound schedule and updates UI", () => {
    const res = calculateCompoundInterest({
      principal: 1000,
      monthlyContribution: 0,
      annualRatePercent: 10,
      years: 2,
      compoundsPerYear: 1,
    })
    expect(res.finalBalance).toBeCloseTo(1210, 1)
    expect(res.totalInterest).toBeCloseTo(210, 1)

    render(<CompoundInterestCalculator />)
    fireEvent.change(screen.getByLabelText("Years"), {
      target: { value: "10" },
    })
    expect(screen.getByText("Year 10")).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { flipCoins, rollDice } from "@/lib/tools/interactive-tools"
import { DiceCoinRoller } from "@/components/tools/dice-coin-roller"

describe("DiceCoinRoller", () => {
  test("rolls dice within valid bounds and flips coins", () => {
    const res = rollDice(20, 3, 2)
    expect(res.rolls).toHaveLength(3)
    res.rolls.forEach((r) => {
      expect(r).toBeGreaterThanOrEqual(1)
      expect(r).toBeLessThanOrEqual(20)
    })
    expect(res.total).toBe(res.subtotal + 2)

    const flips = flipCoins(5)
    expect(flips).toHaveLength(5)

    render(<DiceCoinRoller />)
    fireEvent.click(screen.getByRole("button", { name: /^d20$/i }))
    expect(screen.getByText(/2d20\+0/)).toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from "@testing-library/react"

import { stepGameOfLife } from "@/lib/tools/interactive-tools"
import { GameOfLife } from "@/components/tools/game-of-life"

describe("GameOfLife", () => {
  test("advances oscillator blinker correctly and steps generation in UI", () => {
    const grid = new Array<boolean>(25).fill(false)
    grid[2 * 5 + 1] = true
    grid[2 * 5 + 2] = true
    grid[2 * 5 + 3] = true
    const next = stepGameOfLife(grid, 5, 5, false)
    expect(next[1 * 5 + 2]).toBe(true)
    expect(next[2 * 5 + 2]).toBe(true)
    expect(next[3 * 5 + 2]).toBe(true)
    expect(next[2 * 5 + 1]).toBe(false)

    render(<GameOfLife />)
    expect(screen.getByText("Gen: 0")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Step +1" }))
    expect(screen.getByText("Gen: 1")).toBeInTheDocument()
  })
})

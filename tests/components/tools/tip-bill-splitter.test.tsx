import { fireEvent, render, screen } from "@testing-library/react"

import { calculateTipAndBillSplit } from "@/lib/tools/finance-math"
import { TipBillSplitter } from "@/components/tools/tip-bill-splitter"

describe("TipBillSplitter", () => {
  test("calculates tip, tax, and per-person shares", () => {
    const res = calculateTipAndBillSplit({
      billAmount: 100,
      taxPercent: 10,
      tipPercent: 20,
      people: 2,
      tipOnPreTax: true,
    })
    expect(res.totalAmount).toBe(130)
    expect(res.perPerson).toBe(65)

    render(<TipBillSplitter />)
    fireEvent.click(screen.getByRole("button", { name: "20% Tip" }))
    expect(screen.getByText("Tip (20%)")).toBeInTheDocument()
  })
})

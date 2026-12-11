"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { calculateTipAndBillSplit } from "@/lib/tools/finance-math"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"

const fmtCurrency = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(v)

export function TipBillSplitter() {
  const [billAmount, setBillAmount] = useState(120)
  const [taxPercent, setTaxPercent] = useState(8)
  const [tipPercent, setTipPercent] = useState(18)
  const [people, setPeople] = useState(4)
  const [tipOnPreTax, setTipOnPreTax] = useState(true)
  const [roundUp, setRoundUp] = useState(false)

  const result = useMemo(
    () =>
      calculateTipAndBillSplit({
        billAmount,
        taxPercent,
        tipPercent,
        people,
        tipOnPreTax,
        roundUpPerPerson: roundUp,
      }),
    [billAmount, taxPercent, tipPercent, people, tipOnPreTax, roundUp]
  )

  const summary = `Bill: ${fmtCurrency(result.subtotal)} | Tax: ${fmtCurrency(result.taxAmount)} | Tip: ${fmtCurrency(result.tipAmount)} | Total: ${fmtCurrency(result.totalAmount)} | Per Person (${people}): ${fmtCurrency(result.perPerson)}`
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Tip & Bill Splitter"
      description="Calculate restaurant tips, taxes, and even per-person splits with optional pre-tax tipping and dollar rounding"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[10, 15, 18, 20, 25].map((pct) => (
            <Button
              key={pct}
              type="button"
              size="sm"
              variant={tipPercent === pct ? "default" : "outline"}
              onClick={() => setTipPercent(pct)}
            >
              {pct}% Tip
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Bill Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="tip-bill">Subtotal ($)</Label>
                  <Input
                    id="tip-bill"
                    type="number"
                    min={0}
                    step="0.01"
                    value={billAmount}
                    onChange={(e) => setBillAmount(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tip-people">Split Between (People)</Label>
                  <Input
                    id="tip-people"
                    type="number"
                    min={1}
                    max={100}
                    value={people}
                    onChange={(e) => setPeople(Number(e.target.value) || 1)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="tip-tax">Tax (%)</Label>
                  <Input
                    id="tip-tax"
                    type="number"
                    min={0}
                    step="0.1"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tip-pct">Tip (%)</Label>
                  <Input
                    id="tip-pct"
                    type="number"
                    min={0}
                    step="1"
                    value={tipPercent}
                    onChange={(e) => setTipPercent(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="tip-pretax">
                    Calculate tip on pre-tax subtotal
                  </Label>
                  <Switch
                    id="tip-pretax"
                    checked={tipOnPreTax}
                    onCheckedChange={setTipOnPreTax}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="tip-round">Round up per-person share</Label>
                  <Switch
                    id="tip-round"
                    checked={roundUp}
                    onCheckedChange={setRoundUp}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Split Summary</CardTitle>
                <CopyButton text={summary} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-primary/10 border-primary/20 rounded-lg border p-4 text-center">
                <div className="text-muted-foreground text-xs uppercase">
                  Each Person Pays
                </div>
                <div className="text-primary mt-1 font-mono text-3xl font-semibold">
                  {fmtCurrency(result.perPerson)}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-mono">
                    {fmtCurrency(result.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">
                    Tax ({taxPercent}%)
                  </span>
                  <span className="font-mono">
                    {fmtCurrency(result.taxAmount)}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">
                    Tip ({tipPercent}%)
                  </span>
                  <span className="font-mono">
                    {fmtCurrency(result.tipAmount)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Grand Total</span>
                  <span className="font-mono">
                    {fmtCurrency(result.totalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { calculateSavingsGoal } from "@/lib/tools/finance-math"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolLayout } from "@/components/common"

const fmtCurrency = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(v)

export function SavingsGoalCalculator() {
  const [target, setTarget] = useState(25000)
  const [initial, setInitial] = useState(3000)
  const [rate, setRate] = useState(4.5)
  const [months, setMonths] = useState(36)

  const res = useMemo(
    () =>
      calculateSavingsGoal({
        targetAmount: target,
        initialSavings: initial,
        annualRatePercent: rate,
        months,
      }),
    [target, initial, rate, months]
  )

  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Savings Goal Calculator"
      description="Calculate the exact monthly deposit required to reach a target savings goal given your starting balance, timeline, and APY"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[12, 24, 36, 60, 120].map((m) => (
            <Button
              key={m}
              type="button"
              size="sm"
              variant={months === m ? "default" : "outline"}
              onClick={() => setMonths(m)}
            >
              {m} months
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Goal Inputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sg-target">Target Goal ($)</Label>
                <Input
                  id="sg-target"
                  type="number"
                  min={0}
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sg-initial">Initial Savings ($)</Label>
                <Input
                  id="sg-initial"
                  type="number"
                  min={0}
                  value={initial}
                  onChange={(e) => setInitial(Number(e.target.value) || 0)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sg-rate">Annual APY (%)</Label>
                  <Input
                    id="sg-rate"
                    type="number"
                    min={0}
                    step="0.1"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sg-months">Timeline (Months)</Label>
                  <Input
                    id="sg-months"
                    type="number"
                    min={1}
                    max={600}
                    value={months}
                    onChange={(e) => setMonths(Number(e.target.value) || 1)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Monthly Plan</CardTitle>
                <Badge variant="outline">{months} months</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-primary/10 border-primary/20 rounded-lg border p-4 text-center">
                <div className="text-muted-foreground text-xs uppercase">
                  Required Monthly Deposit
                </div>
                <div className="text-primary mt-1 font-mono text-3xl font-semibold">
                  {fmtCurrency(res.requiredMonthlyDeposit)}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-secondary/30 rounded border p-3">
                  <div className="text-muted-foreground text-xs">Projected</div>
                  <div className="font-mono text-sm font-semibold">
                    {fmtCurrency(res.projectedFinal)}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded border p-3">
                  <div className="text-muted-foreground text-xs">Deposits</div>
                  <div className="font-mono text-sm font-semibold">
                    {fmtCurrency(res.totalDeposits)}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded border p-3">
                  <div className="text-muted-foreground text-xs">Interest</div>
                  <div className="font-mono text-sm font-semibold">
                    {fmtCurrency(res.totalInterest)}
                  </div>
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

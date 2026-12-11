"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { calculateCompoundInterest } from "@/lib/tools/finance-math"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FeatureGrid, ToolLayout } from "@/components/common"

const fmtCurrency = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(v)

export function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState(5000)
  const [monthly, setMonthly] = useState(250)
  const [rate, setRate] = useState(7.5)
  const [years, setYears] = useState(15)
  const [compounds, setCompounds] = useState(12)

  const result = useMemo(
    () =>
      calculateCompoundInterest({
        principal,
        monthlyContribution: monthly,
        annualRatePercent: rate,
        years,
        compoundsPerYear: compounds,
      }),
    [principal, monthly, rate, years, compounds]
  )

  const maxBal = Math.max(1, result.finalBalance)
  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Compound Interest Calculator"
      description="Project investment growth with recurring monthly contributions, compounding frequencies, and a year-by-year schedule"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ci-principal">Initial Principal ($)</Label>
                <Input
                  id="ci-principal"
                  type="number"
                  min={0}
                  value={principal}
                  onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ci-monthly">Monthly Contribution ($)</Label>
                <Input
                  id="ci-monthly"
                  type="number"
                  min={0}
                  value={monthly}
                  onChange={(e) => setMonthly(Number(e.target.value) || 0)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ci-rate">Annual Rate (%)</Label>
                  <Input
                    id="ci-rate"
                    type="number"
                    min={0}
                    step="0.1"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ci-years">Years</Label>
                  <Input
                    id="ci-years"
                    type="number"
                    min={1}
                    max={60}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value) || 1)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ci-freq">Compounding Frequency</Label>
                <Select
                  value={String(compounds)}
                  onValueChange={(v) => setCompounds(Number(v))}
                >
                  <SelectTrigger id="ci-freq">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Annually (1/yr)</SelectItem>
                    <SelectItem value="4">Quarterly (4/yr)</SelectItem>
                    <SelectItem value="12">Monthly (12/yr)</SelectItem>
                    <SelectItem value="365">Daily (365/yr)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Projected Growth</CardTitle>
                <Badge variant="default" className="font-mono">
                  Final: {fmtCurrency(result.finalBalance)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground text-xs">
                    Final Balance
                  </div>
                  <div className="font-mono text-xl font-semibold">
                    {fmtCurrency(result.finalBalance)}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground text-xs">
                    Total Contributions
                  </div>
                  <div className="font-mono text-xl font-semibold">
                    {fmtCurrency(result.totalContributions)}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground text-xs">
                    Total Interest Earned
                  </div>
                  <div className="text-primary font-mono text-xl font-semibold">
                    {fmtCurrency(result.totalInterest)}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-muted-foreground text-xs font-medium">
                  Annual Growth Breakdown
                </div>
                <div className="max-h-[240px] space-y-1.5 overflow-y-auto pr-1">
                  {result.schedule.map((row) => {
                    const contribPct = (row.contributions / maxBal) * 100
                    const interestPct = (row.interest / maxBal) * 100
                    return (
                      <div key={row.year} className="space-y-1">
                        <div className="flex justify-between font-mono text-xs">
                          <span>Year {row.year}</span>
                          <span>{fmtCurrency(row.balance)}</span>
                        </div>
                        <div className="bg-secondary flex h-2 overflow-hidden rounded-full">
                          <div
                            className="bg-foreground/60"
                            style={{ width: `${contribPct}%` }}
                          />
                          <div
                            className="bg-primary"
                            style={{ width: `${interestPct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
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

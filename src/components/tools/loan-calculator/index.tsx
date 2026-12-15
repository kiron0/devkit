"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildLoan,
  monthlyHousingCost,
  scheduleToCsv,
  yearlySummary,
} from "@/lib/tools/loan"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Download } from "@/components/icons"
import { downloadText, ErrorNote } from "@/components/tools/shared/tool-panels"

const money = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

function NumberField({
  id,
  label,
  value,
  onChange,
  step = 1,
  suffix,
}: {
  id: string
  label: string
  value: number
  onChange: (n: number) => void
  step?: number
  suffix?: string
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {suffix && (
          <span className="text-muted-foreground font-normal"> ({suffix})</span>
        )}
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step={step}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
      />
    </div>
  )
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: string
}) {
  return (
    <div className="rounded-md border p-3">
      <div
        className={`font-mono text-xl font-semibold tabular-nums ${tone ?? ""}`}
      >
        {value}
      </div>
      <div className="text-muted-foreground text-xs">{label}</div>
    </div>
  )
}

export function LoanCalculator() {
  const [mode, setMode] = useState<"loan" | "mortgage">("mortgage")
  const [amount, setAmount] = useState(25000)
  const [price, setPrice] = useState(400000)
  const [downPct, setDownPct] = useState(20)
  const [rate, setRate] = useState(6.5)
  const [years, setYears] = useState(30)
  const [extra, setExtra] = useState(0)
  const [tax, setTax] = useState(4800)
  const [insurance, setInsurance] = useState(1500)
  const [hoa, setHoa] = useState(0)
  const [pmi, setPmi] = useState(0.5)
  const [view, setView] = useState<"yearly" | "monthly">("yearly")

  const principal =
    mode === "mortgage" ? Math.max(0, price - (price * downPct) / 100) : amount
  const months = Math.round(years * 12)

  const result = useMemo(() => {
    try {
      return { loan: buildLoan(principal, rate, months, extra), error: "" }
    } catch (err) {
      return {
        loan: null,
        error: err instanceof Error ? err.message : "Invalid input",
      }
    }
  }, [principal, rate, months, extra])

  const loan = result.loan
  const housing =
    loan && mode === "mortgage"
      ? monthlyHousingCost(principal, price, loan.payment, {
          propertyTaxYearly: tax,
          insuranceYearly: insurance,
          hoaMonthly: hoa,
          pmiRatePct: pmi,
        })
      : null
  const years_ = useMemo(
    () => (loan ? yearlySummary(loan.schedule) : []),
    [loan]
  )
  const maxYear = Math.max(1, ...years_.map((y) => y.principal + y.interest))
  const interestShare = loan
    ? loan.totalInterest / (loan.totalInterest + principal)
    : 0

  const features = getCommonFeatures(["REAL_TIME", "EXPORT", "PRIVACY"])

  return (
    <ToolLayout
      title="Loan & Mortgage Calculator"
      description="Calculate the monthly payment, full amortization schedule, and total interest for any loan or mortgage, including taxes, insurance, PMI, and how much extra payments save"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Loan</CardTitle>
                <Tabs
                  value={mode}
                  onValueChange={(v) => setMode(v as "loan" | "mortgage")}
                >
                  <TabsList>
                    <TabsTrigger value="mortgage">Mortgage</TabsTrigger>
                    <TabsTrigger value="loan">Loan</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 pt-0">
              {mode === "mortgage" ? (
                <>
                  <NumberField
                    id="ln-price"
                    label="Home price"
                    value={price}
                    onChange={setPrice}
                    step={1000}
                  />
                  <NumberField
                    id="ln-down"
                    label="Down payment"
                    suffix="%"
                    value={downPct}
                    onChange={(n) => setDownPct(Math.min(100, n))}
                    step={0.5}
                  />
                </>
              ) : (
                <div className="col-span-2">
                  <NumberField
                    id="ln-amount"
                    label="Loan amount"
                    value={amount}
                    onChange={setAmount}
                    step={500}
                  />
                </div>
              )}
              <NumberField
                id="ln-rate"
                label="Interest rate"
                suffix="% per year"
                value={rate}
                onChange={setRate}
                step={0.05}
              />
              <NumberField
                id="ln-years"
                label="Term"
                suffix="years"
                value={years}
                onChange={(n) => setYears(Math.min(100, n))}
                step={1}
              />
              <div className="col-span-2">
                <NumberField
                  id="ln-extra"
                  label="Extra payment each month"
                  value={extra}
                  onChange={setExtra}
                  step={50}
                />
              </div>
              {mode === "mortgage" && (
                <>
                  <NumberField
                    id="ln-tax"
                    label="Property tax"
                    suffix="per year"
                    value={tax}
                    onChange={setTax}
                    step={100}
                  />
                  <NumberField
                    id="ln-ins"
                    label="Home insurance"
                    suffix="per year"
                    value={insurance}
                    onChange={setInsurance}
                    step={100}
                  />
                  <NumberField
                    id="ln-hoa"
                    label="HOA"
                    suffix="per month"
                    value={hoa}
                    onChange={setHoa}
                    step={10}
                  />
                  <NumberField
                    id="ln-pmi"
                    label="PMI rate"
                    suffix="% per year"
                    value={pmi}
                    onChange={setPmi}
                    step={0.05}
                  />
                </>
              )}
              {mode === "mortgage" && (
                <p className="text-muted-foreground col-span-2 text-xs">
                  Loan amount {money(principal)}. PMI applies while the loan is
                  above 80% of the home price.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="min-w-0 space-y-6">
            {result.error && <ErrorNote>{result.error}</ErrorNote>}
            {loan && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Stat
                    label={
                      housing
                        ? "Monthly payment (all costs)"
                        : "Monthly payment"
                    }
                    value={money(housing ? housing.total : loan.payment)}
                  />
                  <Stat
                    label="Principal & interest"
                    value={money(loan.payment)}
                  />
                  <Stat
                    label="Total interest"
                    value={money(loan.totalInterest)}
                  />
                  <Stat label="Total paid" value={money(loan.totalPaid)} />
                  <Stat
                    label="Payoff"
                    value={`${Math.floor(loan.months / 12)}y ${loan.months % 12}m`}
                  />
                  {extra > 0 ? (
                    <Stat
                      label={`Saved with extra (${loan.monthsSaved} months sooner)`}
                      value={money(loan.interestSaved)}
                      tone="text-emerald-600 dark:text-emerald-400"
                    />
                  ) : (
                    <Stat
                      label="Interest share of payments"
                      value={`${Math.round(interestShare * 100)}%`}
                    />
                  )}
                </div>
                {housing && (
                  <Card>
                    <CardContent className="space-y-2 pt-6">
                      <div className="flex h-3 overflow-hidden rounded-full">
                        {[
                          [housing.principalAndInterest, "bg-foreground"],
                          [housing.tax, "bg-sky-500"],
                          [housing.insurance, "bg-amber-500"],
                          [housing.pmi, "bg-rose-500"],
                          [housing.hoa, "bg-violet-500"],
                        ].map(([v, c], i) => (
                          <div
                            key={i}
                            className={c as string}
                            style={{
                              width: `${((v as number) / housing.total) * 100}%`,
                            }}
                          />
                        ))}
                      </div>
                      <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span>
                          Principal & interest{" "}
                          {money(housing.principalAndInterest)}
                        </span>
                        <span className="text-sky-600 dark:text-sky-400">
                          Tax {money(housing.tax)}
                        </span>
                        <span className="text-amber-600 dark:text-amber-400">
                          Insurance {money(housing.insurance)}
                        </span>
                        {housing.pmi > 0 && (
                          <span className="text-rose-600 dark:text-rose-400">
                            PMI {money(housing.pmi)}
                          </span>
                        )}
                        {housing.hoa > 0 && (
                          <span className="text-violet-600 dark:text-violet-400">
                            HOA {money(housing.hoa)}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">
                      Principal vs interest by year
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div
                      className="flex h-36 items-end gap-0.5"
                      role="img"
                      aria-label="Yearly principal and interest"
                    >
                      {years_.map((y) => (
                        <div
                          key={y.year}
                          className="flex flex-1 flex-col justify-end"
                          title={`Year ${y.year}: principal ${money(y.principal)}, interest ${money(y.interest)}`}
                        >
                          <div
                            className="bg-rose-500/70"
                            style={{
                              height: `${(y.interest / maxYear) * 128}px`,
                            }}
                          />
                          <div
                            className="bg-foreground/80"
                            style={{
                              height: `${(y.principal / maxYear) * 128}px`,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="text-muted-foreground mt-2 flex gap-4 text-xs">
                      <span className="flex items-center gap-1.5">
                        <span className="bg-foreground/80 h-2.5 w-2.5 rounded-sm" />
                        Principal
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/70" />
                        Interest
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>

        {loan && (
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Amortization schedule</CardTitle>
                <div className="flex gap-2">
                  <Tabs
                    value={view}
                    onValueChange={(v) => setView(v as "yearly" | "monthly")}
                  >
                    <TabsList>
                      <TabsTrigger value="yearly">Yearly</TabsTrigger>
                      <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    </TabsList>
                  </Tabs>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      downloadText(
                        "amortization.csv",
                        scheduleToCsv(loan.schedule),
                        "text/csv"
                      )
                    }
                  >
                    <Download className="h-4 w-4" />
                    CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="max-h-[480px] overflow-auto pt-0">
              <table className="w-full text-right text-sm tabular-nums">
                <thead className="bg-card text-muted-foreground sticky top-0 text-xs">
                  <tr className="border-b">
                    <th className="py-2 text-left font-normal">
                      {view === "yearly" ? "Year" : "Month"}
                    </th>
                    {view === "monthly" && (
                      <th className="py-2 font-normal">Payment</th>
                    )}
                    <th className="py-2 font-normal">Principal</th>
                    <th className="py-2 font-normal">Interest</th>
                    {view === "monthly" && extra > 0 && (
                      <th className="py-2 font-normal">Extra</th>
                    )}
                    <th className="py-2 font-normal">Balance</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-xs">
                  {view === "yearly"
                    ? years_.map((y) => (
                        <tr key={y.year} className="border-b last:border-b-0">
                          <td className="py-1.5 text-left">{y.year}</td>
                          <td className="py-1.5">{money(y.principal)}</td>
                          <td className="py-1.5">{money(y.interest)}</td>
                          <td className="py-1.5">{money(y.balance)}</td>
                        </tr>
                      ))
                    : loan.schedule.map((r) => (
                        <tr key={r.month} className="border-b last:border-b-0">
                          <td className="py-1.5 text-left">{r.month}</td>
                          <td className="py-1.5">{money(r.payment)}</td>
                          <td className="py-1.5">{money(r.principal)}</td>
                          <td className="py-1.5">{money(r.interest)}</td>
                          {extra > 0 && (
                            <td className="py-1.5">{money(r.extra)}</td>
                          )}
                          <td className="py-1.5">{money(r.balance)}</td>
                        </tr>
                      ))}
                </tbody>
              </table>
              {loan.months < months && (
                <Badge variant="secondary" className="mt-3">
                  Paid off {months - loan.months} months early
                </Badge>
              )}
            </CardContent>
          </Card>
        )}

        <p className="text-muted-foreground text-xs">
          Estimates only. Interest is rounded to the cent each month; lenders
          may round differently.
        </p>
        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

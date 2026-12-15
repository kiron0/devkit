"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  computePercent,
  evaluateSheet,
  formatResult,
  MATH_FUNCTION_NAMES,
  type AngleMode,
  type PercentMode,
} from "@/lib/tools/calc-tools"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"

const SAMPLE = `price = 1299
discount = 15%
total = price * (1 - discount)
tax = total * 8.25%
total + tax
sqrt(2) * 10
5! / ncr(5, 2)
sin(30)`

const PERCENT_MODES: Array<{
  id: PercentMode
  before: string
  middle: string
  after: string
  unit: "" | "%"
}> = [
  { id: "percent-of", before: "What is", middle: "% of", after: "?", unit: "" },
  {
    id: "what-percent",
    before: "",
    middle: "is what % of",
    after: "?",
    unit: "%",
  },
  { id: "change", before: "Change from", middle: "to", after: "", unit: "%" },
  { id: "increase", before: "Increase", middle: "by", after: "%", unit: "" },
  { id: "decrease", before: "Decrease", middle: "by", after: "%", unit: "" },
  {
    id: "difference",
    before: "Difference between",
    middle: "and",
    after: "",
    unit: "%",
  },
  { id: "reverse", before: "", middle: "is", after: "% of what?", unit: "" },
]

const DEFAULTS: Record<PercentMode, [string, string]> = {
  "percent-of": ["15", "240"],
  "what-percent": ["36", "240"],
  change: ["80", "100"],
  increase: ["250", "12"],
  decrease: ["250", "12"],
  difference: ["90", "110"],
  reverse: ["45", "15"],
}

function PercentRow({ mode }: { mode: (typeof PERCENT_MODES)[number] }) {
  const [a, setA] = useState(DEFAULTS[mode.id][0])
  const [b, setB] = useState(DEFAULTS[mode.id][1])
  const value = computePercent(mode.id, Number(a), Number(b))
  const ok = a.trim() !== "" && b.trim() !== "" && Number.isFinite(value)
  const text = ok ? `${formatResult(value)}${mode.unit}` : "—"
  return (
    <div className="flex flex-wrap items-center gap-2 border-b py-3 text-sm last:border-b-0">
      {mode.before && <span>{mode.before}</span>}
      <Input
        aria-label={`${mode.id} first value`}
        value={a}
        onChange={(e) => setA(e.target.value)}
        inputMode="decimal"
        className="h-8 w-24 font-mono"
      />
      <span>{mode.middle}</span>
      <Input
        aria-label={`${mode.id} second value`}
        value={b}
        onChange={(e) => setB(e.target.value)}
        inputMode="decimal"
        className="h-8 w-24 font-mono"
      />
      {mode.after && <span>{mode.after}</span>}
      <span className="ml-auto flex items-center gap-2">
        <span
          className="font-mono text-base font-semibold tabular-nums"
          data-testid={`pct-${mode.id}`}
        >
          {mode.id === "change" && ok && value > 0 ? "+" : ""}
          {text}
        </span>
        <CopyButton text={ok ? String(Number(value.toPrecision(12))) : ""} />
      </span>
    </div>
  )
}

export function MathPercentageCalculator() {
  const [sheet, setSheet] = useState(SAMPLE)
  const [angle, setAngle] = useState<AngleMode>("deg")

  const lines = useMemo(() => evaluateSheet(sheet, angle), [sheet, angle])
  const lastResult = [...lines].reverse().find((l) => l.result !== null)?.result

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Math & Percentage Calculator"
      description="A line-by-line calculator with variables, functions, factorials, and degree or radian trig, parsed safely without eval, plus every common percentage formula"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Calculation sheet</CardTitle>
                <Tabs
                  value={angle}
                  onValueChange={(v) => setAngle(v as AngleMode)}
                >
                  <TabsList>
                    <TabsTrigger value="deg">Degrees</TabsTrigger>
                    <TabsTrigger value="rad">Radians</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="focus-within:border-ring focus-within:ring-ring/50 grid grid-cols-[minmax(0,1fr)_auto] overflow-hidden rounded-md border transition-[border-color,box-shadow] focus-within:ring-[3px]">
                <Textarea
                  aria-label="Calculation sheet"
                  value={sheet}
                  onChange={(e) => setSheet(e.target.value)}
                  wrap="off"
                  rows={Math.max(10, lines.length + 1)}
                  className="resize-none rounded-none border-0 font-mono text-sm leading-6 shadow-none focus-visible:ring-0"
                  spellCheck={false}
                />
                <div
                  className="bg-muted/40 border-l px-3 py-2 font-mono text-sm leading-6"
                  aria-label="Results"
                >
                  {lines.map((l, i) => (
                    <div
                      key={i}
                      className={`h-6 truncate text-right tabular-nums ${l.error ? "text-destructive" : ""}`}
                      title={l.error ?? undefined}
                    >
                      {l.error
                        ? "error"
                        : l.result !== null
                          ? formatResult(l.result)
                          : ""}
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-xs">
                  Assign with <code className="font-mono">x = 2</code>, reuse
                  the last result as <code className="font-mono">ans</code>. %
                  divides by 100; use <code className="font-mono">mod</code> for
                  remainders.
                </p>
                {lastResult !== undefined && lastResult !== null && (
                  <CopyButton
                    text={String(Number(lastResult.toPrecision(12)))}
                  />
                )}
              </div>
              {lines.some((l) => l.error) && (
                <ul className="text-destructive mt-3 space-y-1 text-xs">
                  {lines.map((l, i) =>
                    l.error ? (
                      <li key={i}>
                        Line {i + 1}: {l.error}
                      </li>
                    ) : null
                  )}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Percentages</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {PERCENT_MODES.map((m) => (
                <PercentRow key={m.id} mode={m} />
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Functions & constants</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5 pt-0">
            {[
              ...MATH_FUNCTION_NAMES.map((f) => `${f}()`),
              "pi",
              "e",
              "tau",
              "phi",
              "mod",
              "!",
              "^",
            ].map((f) => (
              <code
                key={f}
                className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs"
              >
                {f}
              </code>
            ))}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

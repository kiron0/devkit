"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { dateToRoman, fromRoman, toRoman } from "@/lib/tools/calc-tools"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { ErrorNote } from "@/components/tools/shared/tool-panels"

const REFERENCE: Array<[string, number]> = [
  ["I", 1],
  ["V", 5],
  ["X", 10],
  ["L", 50],
  ["C", 100],
  ["D", 500],
  ["M", 1000],
  ["V̅", 5000],
  ["X̅", 10000],
  ["M̅", 1000000],
]

export function RomanNumeralConverter() {
  const [number, setNumber] = useState("2026")
  const [roman, setRoman] = useState("MCMXCIV")
  const [date, setDate] = useState("2026-12-15")

  const toResult = useMemo(() => {
    const trimmed = number.replace(/[,\s_]/g, "")
    if (!trimmed) return { value: "", error: "" }
    if (!/^\d+$/.test(trimmed)) return { value: "", error: "Enter digits only" }
    try {
      return { value: toRoman(Number(trimmed)), error: "" }
    } catch (err) {
      return {
        value: "",
        error: err instanceof Error ? err.message : "Out of range",
      }
    }
  }, [number])

  const fromResult = useMemo(() => {
    if (!roman.trim()) return null
    try {
      return { ...fromRoman(roman), error: "" }
    } catch (err) {
      return {
        value: 0,
        parts: [],
        error: err instanceof Error ? err.message : "Invalid numeral",
      }
    }
  }, [roman])

  const dateResult = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
    if (!m) return ""
    try {
      return dateToRoman(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
    } catch {
      return ""
    }
  }, [date])

  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "COPY_READY"])

  return (
    <ToolLayout
      title="Roman Numeral Converter"
      description="Convert between Arabic and Roman numerals from 1 to 3,999,999 with vinculum notation, strict validation of standard form, a step-by-step breakdown, and dates"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Number to Roman</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Input
                aria-label="Number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                inputMode="numeric"
                className="font-mono text-lg"
              />
              {toResult.error ? (
                <ErrorNote>{toResult.error}</ErrorNote>
              ) : (
                <div className="flex min-h-[64px] items-center justify-between gap-3 rounded-lg border p-4">
                  <span
                    className="font-serif text-3xl tracking-wide break-all"
                    data-testid="roman-output"
                  >
                    {toResult.value || "—"}
                  </span>
                  <CopyButton text={toResult.value} />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Roman to number</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Input
                aria-label="Roman numeral"
                value={roman}
                onChange={(e) => setRoman(e.target.value)}
                className="font-mono text-lg uppercase"
                autoCapitalize="characters"
                spellCheck={false}
              />
              {fromResult?.error ? (
                <ErrorNote>{fromResult.error}</ErrorNote>
              ) : fromResult ? (
                <>
                  <div className="flex min-h-[64px] items-center justify-between gap-3 rounded-lg border p-4">
                    <span className="font-mono text-3xl tabular-nums">
                      {fromResult.value.toLocaleString("en-US")}
                    </span>
                    <CopyButton text={String(fromResult.value)} />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-sm">
                    {fromResult.parts.map((p, i) => (
                      <span
                        key={`${i}-${p.symbol}`}
                        className="flex items-center gap-1.5"
                      >
                        {i > 0 && (
                          <span className="text-muted-foreground">+</span>
                        )}
                        <span className="rounded border px-1.5 py-0.5">
                          <span className="font-serif">{p.symbol}</span>
                          <span className="text-muted-foreground ml-1 font-mono text-xs">
                            {p.value.toLocaleString("en-US")}
                          </span>
                        </span>
                      </span>
                    ))}
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Date in Roman numerals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Label htmlFor="roman-date" className="sr-only">
                Date
              </Label>
              <DatePicker
                id="roman-date"
                value={date}
                onChange={setDate}
                className="w-56"
              />
              <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <span className="font-serif text-xl">{dateResult || "—"}</span>
                <CopyButton text={dateResult} />
              </div>
              <p className="text-muted-foreground text-xs">
                Day · month · year, the common order for tattoos and
                inscriptions.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Symbols</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-5 gap-2 pt-0 text-center">
              {REFERENCE.map(([sym, val]) => (
                <div key={sym} className="rounded-md border p-2">
                  <div className="font-serif text-lg">{sym}</div>
                  <div className="text-muted-foreground font-mono text-xs">
                    {val.toLocaleString("en-US")}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

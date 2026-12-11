"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  convertTemperature,
  formatConvertedNumber,
  TEMPERATURE_UNITS,
  type TempUnitId,
} from "@/lib/tools/converters"
import { Button } from "@/components/ui/button"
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
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { AlertCircle, ArrowLeftRight } from "@/components/icons"

export function TemperatureConverter() {
  const [amount, setAmount] = useState("100")
  const [fromUnit, setFromUnit] = useState<TempUnitId>("C")
  const [toUnit, setToUnit] = useState<TempUnitId>("F")

  const numeric = Number(amount)
  const valid = amount.trim() !== "" && Number.isFinite(numeric)
  const kelvin = valid ? convertTemperature(numeric, fromUnit, "K") : 273.15
  const belowAbsoluteZero = valid && kelvin < 0
  const result = valid
    ? formatConvertedNumber(convertTemperature(numeric, fromUnit, toUnit))
    : "0"

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Temperature Converter"
      description="Convert Celsius, Fahrenheit, Kelvin, and Rankine temperatures with absolute-zero validation and physical reference points"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg">Converter</CardTitle>
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    label: "Absolute Zero",
                    value: "-273.15",
                    unit: "C" as TempUnitId,
                  },
                  {
                    label: "Water Freezing",
                    value: "0",
                    unit: "C" as TempUnitId,
                  },
                  { label: "Body Temp", value: "37", unit: "C" as TempUnitId },
                  {
                    label: "Water Boiling",
                    value: "100",
                    unit: "C" as TempUnitId,
                  },
                ].map((preset) => (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAmount(preset.value)
                      setFromUnit(preset.unit)
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
              <div className="space-y-2">
                <Label htmlFor="temp-from">From</Label>
                <div className="flex gap-2">
                  <Input
                    id="temp-from"
                    type="number"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="font-mono"
                  />
                  <Select
                    value={fromUnit}
                    onValueChange={(v) => setFromUnit(v as TempUnitId)}
                  >
                    <SelectTrigger
                      aria-label="From temperature unit"
                      className="w-[170px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TEMPERATURE_UNITS.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.label} ({u.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                aria-label="Swap temperature units"
                onClick={() => {
                  setFromUnit(toUnit)
                  setToUnit(fromUnit)
                }}
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>

              <div className="space-y-2">
                <Label htmlFor="temp-to">To</Label>
                <div className="flex gap-2">
                  <Input
                    id="temp-to"
                    readOnly
                    value={result}
                    className="font-mono font-semibold"
                  />
                  <Select
                    value={toUnit}
                    onValueChange={(v) => setToUnit(v as TempUnitId)}
                  >
                    <SelectTrigger
                      aria-label="To temperature unit"
                      className="w-[170px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TEMPERATURE_UNITS.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.label} ({u.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <CopyButton text={result} />
                </div>
              </div>
            </div>

            {belowAbsoluteZero && (
              <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  Value is below absolute zero (0 K / -273.15 °C). Physically
                  impossible temperature shown mathematically.
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEMPERATURE_UNITS.map((u) => {
            const val = valid
              ? formatConvertedNumber(
                  convertTemperature(numeric, fromUnit, u.id)
                )
              : "0"
            return (
              <Card key={u.id}>
                <CardContent className="p-4">
                  <div className="text-muted-foreground text-xs">
                    {u.label} ({u.symbol})
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="font-mono text-2xl font-semibold">
                      {val}
                    </span>
                    <CopyButton text={val} size="sm" variant="ghost" />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

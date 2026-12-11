"use client"

import {
  convertByUnits,
  formatConvertedNumber,
  type UnitDef,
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
import { CopyButton } from "@/components/common"
import { ArrowLeftRight } from "@/components/icons"

interface UnitConversionBoardProps {
  units: UnitDef[]
  amount: string
  fromUnit: string
  toUnit: string
  onAmountChange: (value: string) => void
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onSwap: () => void
  presets?: Array<{ label: string; value: string; unitId?: string }>
}

export function UnitConversionBoard({
  units,
  amount,
  fromUnit,
  toUnit,
  onAmountChange,
  onFromChange,
  onToChange,
  onSwap,
  presets,
}: UnitConversionBoardProps) {
  const numeric = Number(amount)
  const valid = amount.trim() !== "" && Number.isFinite(numeric)
  const converted = valid ? convertByUnits(numeric, fromUnit, toUnit, units) : 0
  const formattedResult = valid ? formatConvertedNumber(converted) : "0"
  const fromMeta = units.find((u) => u.id === fromUnit) ?? units[0]
  const toMeta = units.find((u) => u.id === toUnit) ?? units[1] ?? units[0]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">Converter</CardTitle>
            {presets && presets.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onAmountChange(preset.value)
                      if (preset.unitId) onFromChange(preset.unitId)
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
            <div className="space-y-2">
              <Label htmlFor="unit-from-input">From</Label>
              <div className="flex gap-2">
                <Input
                  id="unit-from-input"
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => onAmountChange(e.target.value)}
                  className="font-mono"
                  placeholder="Enter value..."
                />
                <Select value={fromUnit} onValueChange={onFromChange}>
                  <SelectTrigger aria-label="From unit" className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((u) => (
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
              onClick={onSwap}
              aria-label="Swap units"
              className="md:mb-0.5"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </Button>

            <div className="space-y-2">
              <Label htmlFor="unit-to-output">To</Label>
              <div className="flex gap-2">
                <Input
                  id="unit-to-output"
                  readOnly
                  value={formattedResult}
                  className="font-mono font-semibold"
                />
                <Select value={toUnit} onValueChange={onToChange}>
                  <SelectTrigger aria-label="To unit" className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.label} ({u.symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <CopyButton text={`${formattedResult} ${toMeta.symbol}`} />
              </div>
            </div>
          </div>

          <div className="bg-muted/40 rounded-lg border px-4 py-3 font-mono text-sm">
            {valid
              ? `${amount} ${fromMeta.symbol} = ${formattedResult} ${toMeta.symbol}`
              : "Enter a numeric value above to convert"}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">All Equivalent Units</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {units.map((unit) => {
              const val = valid
                ? formatConvertedNumber(
                    convertByUnits(numeric, fromUnit, unit.id, units)
                  )
                : "0"
              return (
                <div
                  key={unit.id}
                  className="border-border bg-secondary/20 flex items-center justify-between rounded-lg border px-3 py-2.5"
                >
                  <div>
                    <div className="text-sm font-medium">{unit.label}</div>
                    <div className="text-muted-foreground text-xs">
                      {unit.symbol}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-sm font-semibold">
                      {val}
                    </span>
                    <CopyButton text={val} size="sm" variant="ghost" />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

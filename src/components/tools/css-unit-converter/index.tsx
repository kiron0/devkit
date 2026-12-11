"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  convertCssUnit,
  CSS_UNITS,
  formatCssNum,
  type CssUnit,
} from "@/lib/tools/css-calculators"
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
import { ArrowLeftRight } from "@/components/icons"

export function CssUnitConverter() {
  const [amount, setAmount] = useState("24")
  const [fromUnit, setFromUnit] = useState<CssUnit>("px")
  const [toUnit, setToUnit] = useState<CssUnit>("rem")
  const [rootPx, setRootPx] = useState(16)
  const [parentPx, setParentPx] = useState(16)
  const [viewportW, setViewportW] = useState(1440)
  const [viewportH, setViewportH] = useState(900)

  const ctx = {
    rootPx: Math.max(1, rootPx || 16),
    parentPx: Math.max(1, parentPx || 16),
    viewportW: Math.max(1, viewportW || 1440),
    viewportH: Math.max(1, viewportH || 900),
  }

  const num = Number(amount)
  const valid = amount.trim() !== "" && Number.isFinite(num)
  const output = valid
    ? formatCssNum(convertCssUnit(num, fromUnit, toUnit, ctx))
    : "0"

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="CSS Unit Converter"
      description="Convert px, rem, em, %, vw, vh, pt, pc, in, cm, and mm with customizable root, parent, and viewport context"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Converter & Context</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
              <div className="space-y-2">
                <Label htmlFor="css-from-val">From</Label>
                <div className="flex gap-2">
                  <Input
                    id="css-from-val"
                    type="number"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="font-mono"
                  />
                  <Select
                    value={fromUnit}
                    onValueChange={(v) => setFromUnit(v as CssUnit)}
                  >
                    <SelectTrigger
                      aria-label="From CSS unit"
                      className="w-[180px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CSS_UNITS.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                aria-label="Swap CSS units"
                onClick={() => {
                  setFromUnit(toUnit)
                  setToUnit(fromUnit)
                }}
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>

              <div className="space-y-2">
                <Label htmlFor="css-to-val">To</Label>
                <div className="flex gap-2">
                  <Input
                    id="css-to-val"
                    readOnly
                    value={output}
                    className="font-mono font-semibold"
                  />
                  <Select
                    value={toUnit}
                    onValueChange={(v) => setToUnit(v as CssUnit)}
                  >
                    <SelectTrigger
                      aria-label="To CSS unit"
                      className="w-[180px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CSS_UNITS.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <CopyButton text={`${output}${toUnit}`} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="ctx-root" className="text-xs">
                  Root Font (px)
                </Label>
                <Input
                  id="ctx-root"
                  type="number"
                  min={1}
                  value={rootPx}
                  onChange={(e) => setRootPx(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ctx-parent" className="text-xs">
                  Parent Font (px)
                </Label>
                <Input
                  id="ctx-parent"
                  type="number"
                  min={1}
                  value={parentPx}
                  onChange={(e) => setParentPx(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ctx-vw" className="text-xs">
                  Viewport Width (px)
                </Label>
                <Input
                  id="ctx-vw"
                  type="number"
                  min={1}
                  value={viewportW}
                  onChange={(e) => setViewportW(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ctx-vh" className="text-xs">
                  Viewport Height (px)
                </Label>
                <Input
                  id="ctx-vh"
                  type="number"
                  min={1}
                  value={viewportH}
                  onChange={(e) => setViewportH(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">All Equivalent CSS Units</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CSS_UNITS.map((u) => {
              const converted = valid
                ? formatCssNum(convertCssUnit(num, fromUnit, u.id, ctx))
                : "0"
              return (
                <div
                  key={u.id}
                  className="border-border bg-secondary/20 flex items-center justify-between rounded-md border px-3 py-2.5"
                >
                  <div>
                    <div className="text-sm font-medium">{u.label}</div>
                    <div className="text-muted-foreground text-xs">
                      {u.group}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-sm font-semibold">
                      {converted}
                      {u.id}
                    </span>
                    <CopyButton
                      text={`${converted}${u.id}`}
                      size="sm"
                      variant="ghost"
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

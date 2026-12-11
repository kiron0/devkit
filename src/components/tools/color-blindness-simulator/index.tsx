"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parseHexFlexible, simulateColorBlindness } from "@/lib/tools/color-lab"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"

export function ColorBlindnessSimulator() {
  const [hex, setHex] = useState("#ef4444")

  const safeHex = parseHexFlexible(hex)?.hex6 ?? "#ef4444"
  const simulations = useMemo(() => simulateColorBlindness(safeHex), [safeHex])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Color Blindness Simulator"
      description="Simulate how a color appears across protanopia, deuteranopia, tritanopia, anomalous trichromacy, and achromatopsia"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Source Color</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end gap-4">
            <input
              type="color"
              aria-label="Source color picker"
              value={safeHex}
              onChange={(e) => setHex(e.target.value)}
              className="border-border h-10 w-14 cursor-pointer rounded-md border bg-transparent p-1"
            />
            <div className="w-48 space-y-1.5">
              <Label htmlFor="cvd-hex">Base HEX</Label>
              <Input
                id="cvd-hex"
                value={hex}
                onChange={(e) => setHex(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="flex items-center gap-2">
              <span
                className="border-border h-9 w-9 rounded-md border"
                style={{ backgroundColor: safeHex }}
              />
              <span className="font-mono text-sm">
                Normal Vision: {safeHex}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {simulations.map((sim) => (
            <Card key={sim.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{sim.name}</div>
                    <Badge variant="outline" className="mt-1 text-[11px]">
                      {sim.prevalence}
                    </Badge>
                  </div>
                </div>
                <div className="border-border grid h-14 grid-cols-2 overflow-hidden rounded-md border">
                  <div style={{ backgroundColor: safeHex }} title="Original" />
                  <div style={{ backgroundColor: sim.hex }} title="Simulated" />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span
                    className="font-mono font-medium"
                    data-testid={`cvd-${sim.id}`}
                  >
                    {sim.hex}
                  </span>
                  <CopyButton text={sim.hex} size="sm" variant="ghost" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

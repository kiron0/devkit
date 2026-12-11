"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { generateColorHarmonies, parseHexFlexible } from "@/lib/tools/color-lab"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"

export function ColorRelationshipGenerator() {
  const [hex, setHex] = useState("#2563eb")

  const safeHex = parseHexFlexible(hex)?.hex6 ?? "#2563eb"
  const harmonies = useMemo(() => generateColorHarmonies(safeHex), [safeHex])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Color Relationship Generator"
      description="Explore complementary, analogous, triadic, split-complementary, tetradic, and monochromatic color harmonies from any base hex"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Base Seed Color</CardTitle>
          </CardHeader>
          <CardContent className="flex items-end gap-3">
            <input
              type="color"
              aria-label="Seed color picker"
              value={safeHex}
              onChange={(e) => setHex(e.target.value)}
              className="border-border h-10 w-14 cursor-pointer rounded-md border bg-transparent p-1"
            />
            <div className="w-48 space-y-1.5">
              <Label htmlFor="rel-hex">Base HEX</Label>
              <Input
                id="rel-hex"
                value={hex}
                onChange={(e) => setHex(e.target.value)}
                className="font-mono"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {harmonies.map((group) => (
            <Card key={group.name}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{group.name}</CardTitle>
                  <CopyButton
                    text={group.colors.join(", ")}
                    size="sm"
                    variant="ghost"
                  />
                </div>
                <CardDescription className="text-xs">
                  {group.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <div className="border-border flex h-14 overflow-hidden rounded-lg border">
                  {group.colors.map((c, idx) => (
                    <div
                      key={`${group.name}-${idx}`}
                      className="flex-1"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.colors.map((c, idx) => (
                    <span
                      key={`${group.name}-code-${idx}`}
                      className="border-border bg-secondary/30 rounded border px-2 py-0.5 font-mono text-xs"
                    >
                      {c}
                    </span>
                  ))}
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

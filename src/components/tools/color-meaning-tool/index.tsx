"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeColorMeaning, parseHexFlexible } from "@/lib/tools/color-lab"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolLayout } from "@/components/common"

export function ColorMeaningTool() {
  const [hex, setHex] = useState("#10b981")

  const safeHex = parseHexFlexible(hex)?.hex6 ?? "#10b981"
  const profile = useMemo(() => analyzeColorMeaning(safeHex), [safeHex])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Color Meaning Tool"
      description="Inspect a color's hue family, psychological associations, recommended UI semantic role, and readable text foreground"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Inspect Color</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end gap-3">
                <input
                  type="color"
                  aria-label="Color picker"
                  value={safeHex}
                  onChange={(e) => setHex(e.target.value)}
                  className="border-border h-10 w-14 cursor-pointer rounded-md border bg-transparent p-1"
                />
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="cm-hex">HEX Color</Label>
                  <Input
                    id="cm-hex"
                    value={hex}
                    onChange={(e) => setHex(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>

              <div
                className="border-border flex h-28 items-center justify-center rounded-lg border font-mono text-sm font-semibold"
                style={{
                  backgroundColor: safeHex,
                  color: profile.suggestedTextColor,
                }}
              >
                Best Text Contrast: {profile.suggestedTextColor}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg" data-testid="color-family">
                {profile.family}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {profile.associations.map((trait) => (
                  <Badge key={trait} variant="secondary">
                    {trait}
                  </Badge>
                ))}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {profile.uiRole}
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground">
                    Contrast vs #000000
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold">
                    {profile.contrastOnBlack}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground">
                    Contrast vs #FFFFFF
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold">
                    {profile.contrastOnWhite}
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

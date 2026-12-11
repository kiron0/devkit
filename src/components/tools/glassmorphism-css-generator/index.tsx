"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { generateGlassmorphismCss } from "@/lib/tools/design-tools"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function GlassmorphismCssGenerator() {
  const [blur, setBlur] = useState(14)
  const [opacity, setOpacity] = useState(0.18)
  const [saturation, setSaturation] = useState(160)
  const [borderOpacity, setBorderOpacity] = useState(0.28)
  const [radius, setRadius] = useState(16)
  const [tintHex, setTintHex] = useState("#ffffff")

  const glass = useMemo(
    () =>
      generateGlassmorphismCss({
        blur,
        opacity,
        saturation,
        borderOpacity,
        radius,
        tintHex,
      }),
    [blur, opacity, saturation, borderOpacity, radius, tintHex]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Glassmorphism CSS Generator"
      description="Craft frosted-glass cards with backdrop-blur, saturation, border translucency, CSS rules, and Tailwind arbitrary utilities"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Glass Properties</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="gl-blur">Blur (px)</Label>
                <Input
                  id="gl-blur"
                  type="number"
                  min={0}
                  max={60}
                  value={blur}
                  onChange={(e) => setBlur(Number(e.target.value) || 0)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gl-opacity">Background Opacity (0–1)</Label>
                <Input
                  id="gl-opacity"
                  type="number"
                  min={0}
                  max={1}
                  step={0.02}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value) || 0)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gl-sat">Saturation (%)</Label>
                <Input
                  id="gl-sat"
                  type="number"
                  min={100}
                  max={300}
                  step={10}
                  value={saturation}
                  onChange={(e) => setSaturation(Number(e.target.value) || 100)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gl-border">Border Opacity (0–1)</Label>
                <Input
                  id="gl-border"
                  type="number"
                  min={0}
                  max={1}
                  step={0.02}
                  value={borderOpacity}
                  onChange={(e) =>
                    setBorderOpacity(Number(e.target.value) || 0)
                  }
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gl-radius">Border Radius (px)</Label>
                <Input
                  id="gl-radius"
                  type="number"
                  min={0}
                  max={64}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value) || 0)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gl-tint">Tint HEX</Label>
                <Input
                  id="gl-tint"
                  value={tintHex}
                  onChange={(e) => setTintHex(e.target.value)}
                  className="font-mono"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Frosted Surface Preview</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div
                className="flex h-52 items-center justify-center rounded-lg p-6"
                style={{
                  background:
                    "linear-gradient(135deg, #1d4ed8 0%, #0f766e 100%)",
                }}
              >
                <div
                  data-testid="glass-preview"
                  style={{
                    backgroundColor: glass.bg,
                    backdropFilter: glass.backdrop,
                    WebkitBackdropFilter: glass.backdrop,
                    borderRadius: `${radius}px`,
                    border: `1px solid ${glass.border}`,
                  }}
                  className="w-full max-w-xs p-5 text-white"
                >
                  <div className="text-sm font-semibold">Frosted Panel</div>
                  <p className="mt-1 text-xs text-white/85">
                    backdrop-filter: {glass.backdrop}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                Generated CSS & Tailwind
              </CardTitle>
              <CopyButton text={glass.css} />
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <CodeHighlighter language="css">{glass.css}</CodeHighlighter>
            <div className="border-border bg-secondary/20 flex items-center justify-between rounded-md border px-3 py-2 text-xs">
              <code className="truncate font-mono">{glass.tailwind}</code>
              <CopyButton text={glass.tailwind} size="sm" variant="ghost" />
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

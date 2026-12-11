"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { generateCss3dTextShadow } from "@/lib/tools/design-tools"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function Css3dTextGenerator() {
  const [text, setText] = useState("DEVKIT 3D")
  const [depth, setDepth] = useState(8)
  const [angleDeg, setAngleDeg] = useState(45)
  const [fontSize, setFontSize] = useState(56)
  const [faceColor, setFaceColor] = useState("#f8fafc")
  const [shadowColor, setShadowColor] = useState("#1e3a8a")

  const shadow = useMemo(
    () =>
      generateCss3dTextShadow({
        depth,
        angleDeg,
        shadowColor,
        spreadStep: 1.2,
      }),
    [depth, angleDeg, shadowColor]
  )

  const cssOutput = `.headline-3d {\n  color: ${faceColor};\n  font-size: ${fontSize}px;\n  font-weight: 800;\n  text-shadow: ${shadow.textShadow};\n}`

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="CSS 3D Text Generator"
      description="Create multi-layered isometric 3D extruded typography using pure CSS text-shadow stacks"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Extrusion Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="t3d-text">Preview Text</Label>
                <Input
                  id="t3d-text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="t3d-depth">Layers (1–24)</Label>
                  <Input
                    id="t3d-depth"
                    type="number"
                    min={1}
                    max={24}
                    value={depth}
                    onChange={(e) => setDepth(Number(e.target.value) || 1)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t3d-angle">Angle (deg)</Label>
                  <Input
                    id="t3d-angle"
                    type="number"
                    min={0}
                    max={360}
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(Number(e.target.value) || 0)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t3d-size">Font Size (px)</Label>
                  <Input
                    id="t3d-size"
                    type="number"
                    min={18}
                    max={120}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value) || 24)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t3d-face">Face HEX</Label>
                  <Input
                    id="t3d-face"
                    value={faceColor}
                    onChange={(e) => setFaceColor(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t3d-shadow">Extrusion HEX</Label>
                  <Input
                    id="t3d-shadow"
                    value={shadowColor}
                    onChange={(e) => setShadowColor(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Live 3D Render</CardTitle>
            </CardHeader>
            <CardContent className="flex min-h-[210px] items-center justify-center rounded-b-xl bg-slate-900 px-6">
              <div
                data-testid="text-3d-preview"
                style={{
                  color: faceColor,
                  fontSize: `${fontSize}px`,
                  textShadow: shadow.textShadow,
                }}
                className="text-center font-extrabold tracking-tight select-none"
              >
                {text || "PREVIEW"}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Generated CSS</CardTitle>
              <CopyButton text={cssOutput} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <CodeHighlighter language="css">{cssOutput}</CodeHighlighter>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

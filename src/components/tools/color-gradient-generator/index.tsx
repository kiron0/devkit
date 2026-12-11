"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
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
import { Plus, Trash2 } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

interface GradientStop {
  id: string
  color: string
  position: number
}

export function ColorGradientGenerator() {
  const [type, setType] = useState<"linear" | "radial" | "conic">("linear")
  const [angle, setAngle] = useState(135)
  const [stops, setStops] = useState<GradientStop[]>([
    { id: "s1", color: "#2563eb", position: 0 },
    { id: "s2", color: "#14b8a6", position: 100 },
  ])

  const stopCss = [...stops]
    .sort((a, b) => a.position - b.position)
    .map((s) => `${s.color} ${s.position}%`)
    .join(", ")

  const gradientExpr =
    type === "linear"
      ? `linear-gradient(${angle}deg, ${stopCss})`
      : type === "radial"
        ? `radial-gradient(circle, ${stopCss})`
        : `conic-gradient(from ${angle}deg, ${stopCss})`

  const cssSnippet = `.gradient-surface {\n  background: ${gradientExpr};\n}`

  const addStop = () => {
    setStops((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, color: "#6366f1", position: 50 },
    ])
  }

  const updateStop = (id: string, patch: Partial<GradientStop>) => {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  const removeStop = (id: string) => {
    if (stops.length <= 2) return
    setStops((prev) => prev.filter((s) => s.id !== id))
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Color Gradient Generator"
      description="Build linear, radial, and conic CSS gradients with multi-stop controls, angle tuning, and live preview"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Gradient Stops & Geometry
                </CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addStop}
                >
                  <Plus className="h-4 w-4" />
                  Add Stop
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="grad-type">Gradient Type</Label>
                  <Select
                    value={type}
                    onValueChange={(v) =>
                      setType(v as "linear" | "radial" | "conic")
                    }
                  >
                    <SelectTrigger id="grad-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="linear">Linear</SelectItem>
                      <SelectItem value="radial">Radial</SelectItem>
                      <SelectItem value="conic">Conic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="grad-angle">Angle (deg)</Label>
                  <Input
                    id="grad-angle"
                    type="number"
                    min={0}
                    max={360}
                    disabled={type === "radial"}
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value) || 0)}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {stops.map((stop, idx) => (
                  <div key={stop.id} className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label={`Stop ${idx + 1} color`}
                      value={stop.color}
                      onChange={(e) =>
                        updateStop(stop.id, { color: e.target.value })
                      }
                      className="border-border h-9 w-11 cursor-pointer rounded border bg-transparent p-0.5"
                    />
                    <Input
                      aria-label={`Stop ${idx + 1} hex`}
                      value={stop.color}
                      onChange={(e) =>
                        updateStop(stop.id, { color: e.target.value })
                      }
                      className="w-28 font-mono text-xs"
                    />
                    <Input
                      aria-label={`Stop ${idx + 1} position`}
                      type="number"
                      min={0}
                      max={100}
                      value={stop.position}
                      onChange={(e) =>
                        updateStop(stop.id, {
                          position: Math.max(
                            0,
                            Math.min(100, Number(e.target.value) || 0)
                          ),
                        })
                      }
                      className="w-20 font-mono text-xs"
                    />
                    <span className="text-muted-foreground text-xs">%</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove stop ${idx + 1}`}
                      disabled={stops.length <= 2}
                      onClick={() => removeStop(stop.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Preview & CSS</CardTitle>
                <CopyButton text={cssSnippet} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                data-testid="gradient-preview"
                className="border-border h-40 w-full rounded-lg border"
                style={{ background: gradientExpr }}
              />
              <CodeHighlighter language="css">{cssSnippet}</CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

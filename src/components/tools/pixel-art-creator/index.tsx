"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ColorPicker } from "@/components/ui/color-picker"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import {
  Download,
  Grid3X3,
  Palette,
  RotateCcw,
  Trash2,
} from "@/components/icons"

type DrawTool = "pencil" | "eraser" | "fill" | "eyedropper"

const PALETTE = [
  "#09090b",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#78350f",
  "#64748b",
]

function createSampleGrid(size: number): string[] {
  const grid = new Array<string>(size * size).fill("")
  const cx = Math.floor(size / 2)
  const cy = Math.floor(size / 2)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = Math.abs(x - cx + 0.5)
      const dy = Math.abs(y - cy + 0.5)
      if (dx <= size * 0.25 && dy <= size * 0.25) {
        grid[y * size + x] = "#3b82f6"
      }
      if (dx <= size * 0.12 && dy <= size * 0.12) {
        grid[y * size + x] = "#eab308"
      }
    }
  }
  return grid
}

export function PixelArtCreator() {
  const [gridSize, setGridSize] = useState(16)
  const [pixels, setPixels] = useState<string[]>(() => createSampleGrid(16))
  const [activeColor, setActiveColor] = useState("#3b82f6")
  const [tool, setTool] = useState<DrawTool>("pencil")
  const [mirrorX, setMirrorX] = useState(false)
  const [showGridLines, setShowGridLines] = useState(true)
  const [isDrawing, setIsDrawing] = useState(false)

  const handleSizeChange = (nextSize: number) => {
    setGridSize(nextSize)
    setPixels(createSampleGrid(nextSize))
  }

  const applyAtCell = (idx: number) => {
    if (tool === "eyedropper") {
      const picked = pixels[idx]
      if (picked) {
        setActiveColor(picked)
        setTool("pencil")
      }
      return
    }

    if (tool === "fill") {
      const target = pixels[idx]
      if (target === activeColor) return
      const next = [...pixels]
      const queue = [idx]
      const visited = new Set<number>([idx])
      while (queue.length > 0) {
        const cur = queue.shift()!
        next[cur] = activeColor
        const x = cur % gridSize
        const y = Math.floor(cur / gridSize)
        const neighbors: number[] = []
        if (x > 0) neighbors.push(cur - 1)
        if (x < gridSize - 1) neighbors.push(cur + 1)
        if (y > 0) neighbors.push(cur - gridSize)
        if (y < gridSize - 1) neighbors.push(cur + gridSize)
        for (const n of neighbors) {
          if (!visited.has(n) && next[n] === target) {
            visited.add(n)
            queue.push(n)
          }
        }
      }
      setPixels(next)
      return
    }

    const paintValue = tool === "eraser" ? "" : activeColor
    setPixels((prev) => {
      const next = [...prev]
      next[idx] = paintValue
      if (mirrorX) {
        const x = idx % gridSize
        const y = Math.floor(idx / gridSize)
        const mx = gridSize - 1 - x
        next[y * gridSize + mx] = paintValue
      }
      return next
    })
  }

  const svgOutput = useMemo(() => {
    const rects: string[] = []
    pixels.forEach((color, i) => {
      if (!color) return
      const x = i % gridSize
      const y = Math.floor(i / gridSize)
      rects.push(
        `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`
      )
    })
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${gridSize} ${gridSize}" shape-rendering="crispEdges">${rects.join("")}</svg>`
  }, [pixels, gridSize])

  const exportPng = () => {
    const scale = Math.max(8, Math.floor(512 / gridSize))
    const canvas = document.createElement("canvas")
    canvas.width = gridSize * scale
    canvas.height = gridSize * scale
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    pixels.forEach((color, i) => {
      if (!color) return
      const x = i % gridSize
      const y = Math.floor(i / gridSize)
      ctx.fillStyle = color
      ctx.fillRect(x * scale, y * scale, scale, scale)
    })
    const a = document.createElement("a")
    a.href = canvas.toDataURL("image/png")
    a.download = `pixel-art-${gridSize}x${gridSize}.png`
    a.click()
  }

  const exportSvg = () => {
    const blob = new Blob([svgOutput], { type: "image/svg+xml" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `pixel-art-${gridSize}x${gridSize}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Pixel Art Creator"
      description="Draw crisp sprite sheets and pixel icons on an interactive grid with flood fill, symmetry mirror, and PNG/SVG export"
    >
      <div className="space-y-6" onPointerUp={() => setIsDrawing(false)}>
        <ToolControls>
          <Select
            value={String(gridSize)}
            onValueChange={(v) => handleSizeChange(Number(v))}
          >
            <SelectTrigger className="w-[125px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="8">8 × 8</SelectItem>
              <SelectItem value="16">16 × 16</SelectItem>
              <SelectItem value="24">24 × 24</SelectItem>
              <SelectItem value="32">32 × 32</SelectItem>
            </SelectContent>
          </Select>

          {(["pencil", "eraser", "fill", "eyedropper"] as const).map((t) => (
            <Button
              key={t}
              type="button"
              variant={tool === t ? "default" : "outline"}
              size="sm"
              onClick={() => setTool(t)}
              className="capitalize"
            >
              {t}
            </Button>
          ))}

          <Button type="button" variant="outline" size="sm" onClick={exportPng}>
            <Download className="h-4 w-4" />
            PNG
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={exportSvg}>
            <Download className="h-4 w-4" />
            SVG
          </Button>
          <CopyButton text={svgOutput} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setPixels(new Array<string>(gridSize * gridSize).fill(""))
            }
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPixels(createSampleGrid(gridSize))}
          >
            <RotateCcw className="h-4 w-4" />
            Sample
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Palette className="h-5 w-5" />
                Palette & Options
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Label htmlFor="pixel-color">Active Color</Label>
                <ColorPicker
                  id="pixel-color"
                  aria-label="Active Color"
                  value={activeColor}
                  onChange={(next) => {
                    setActiveColor(next)
                    setTool("pencil")
                  }}
                />
              </div>

              <div className="grid grid-cols-6 gap-2">
                {PALETTE.map((c) => (
                  <Button
                    variant="bare"
                    size="bare"
                    key={c}
                    type="button"
                    aria-label={`Color ${c}`}
                    onClick={() => {
                      setActiveColor(c)
                      setTool("pencil")
                    }}
                    style={{ backgroundColor: c }}
                    className={`h-8 rounded border ${
                      activeColor === c
                        ? "ring-primary ring-2 ring-offset-1"
                        : ""
                    }`}
                  />
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="pixel-mirror">Mirror Horizontally</Label>
                  <Switch
                    id="pixel-mirror"
                    checked={mirrorX}
                    onCheckedChange={setMirrorX}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="pixel-gridlines">Show Grid Lines</Label>
                  <Switch
                    id="pixel-gridlines"
                    checked={showGridLines}
                    onCheckedChange={setShowGridLines}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Grid3X3 className="h-5 w-5" />
                Canvas ({gridSize}×{gridSize})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <div
                role="grid"
                aria-label="Pixel art canvas"
                className="grid w-full max-w-[384px] touch-none rounded border select-none"
                style={{
                  gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                  aspectRatio: "1 / 1",
                }}
              >
                {pixels.map((color, idx) => (
                  <Button
                    variant="bare"
                    size="bare"
                    key={idx}
                    type="button"
                    aria-label={`Pixel ${idx}`}
                    onPointerDown={() => {
                      setIsDrawing(true)
                      applyAtCell(idx)
                    }}
                    onPointerEnter={() => {
                      if (
                        isDrawing &&
                        (tool === "pencil" || tool === "eraser")
                      ) {
                        applyAtCell(idx)
                      }
                    }}
                    style={{ backgroundColor: color || "transparent" }}
                    className={
                      showGridLines ? "border-border/30 border-[0.5px]" : ""
                    }
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

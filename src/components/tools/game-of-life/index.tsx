"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { csprngInt, stepGameOfLife } from "@/lib/tools/interactive-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Pause, Play, RefreshCw, RotateCcw, Trash2 } from "@/components/icons"

const GRID_SIZE = 24

function makePresetGrid(preset: "glider" | "blinker" | "pulsar"): boolean[] {
  const g = new Array<boolean>(GRID_SIZE * GRID_SIZE).fill(false)
  const set = (r: number, c: number) => {
    if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) {
      g[r * GRID_SIZE + c] = true
    }
  }
  if (preset === "glider") {
    ;[
      [1, 2],
      [2, 3],
      [3, 1],
      [3, 2],
      [3, 3],
    ].forEach(([r, c]) => set(r, c))
  } else if (preset === "blinker") {
    ;[
      [11, 10],
      [11, 11],
      [11, 12],
      [6, 5],
      [6, 6],
      [7, 5],
      [7, 6],
    ].forEach(([r, c]) => set(r, c))
  } else {
    const offsets = [
      [2, 4],
      [2, 5],
      [2, 6],
      [4, 2],
      [5, 2],
      [6, 2],
      [7, 4],
      [7, 5],
      [7, 6],
      [4, 7],
      [5, 7],
      [6, 7],
    ]
    const cx = 12
    const cy = 12
    for (const [dr, dc] of offsets) {
      set(cy - dr, cx - dc)
      set(cy - dr, cx + dc)
      set(cy + dr, cx - dc)
      set(cy + dr, cx + dc)
    }
  }
  return g
}

export function GameOfLife() {
  const [grid, setGrid] = useState<boolean[]>(() => makePresetGrid("glider"))
  const [generation, setGeneration] = useState(0)
  const [running, setRunning] = useState(false)
  const [speedMs, setSpeedMs] = useState(180)
  const [wrapEdges, setWrapEdges] = useState(true)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setGrid((prev) => stepGameOfLife(prev, GRID_SIZE, GRID_SIZE, wrapEdges))
      setGeneration((g) => g + 1)
    }, speedMs)
    return () => clearInterval(id)
  }, [running, speedMs, wrapEdges])

  const stepOnce = () => {
    setGrid((prev) => stepGameOfLife(prev, GRID_SIZE, GRID_SIZE, wrapEdges))
    setGeneration((g) => g + 1)
  }

  const randomize = () => {
    setRunning(false)
    setGeneration(0)
    setGrid(
      Array.from({ length: GRID_SIZE * GRID_SIZE }, () => csprngInt(4) === 0)
    )
  }

  const toggleCell = (idx: number) => {
    setGrid((prev) => prev.map((v, i) => (i === idx ? !v : v)))
  }

  const aliveCount = grid.filter(Boolean).length
  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Game of Life Simulator"
      description="Explore Conway's Game of Life cellular automaton with classic oscillator/spaceship patterns, toroidal wrap, and step playback"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button type="button" onClick={() => setRunning((r) => !r)}>
            {running ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {running ? "Pause" : "Play"}
          </Button>
          <Button type="button" variant="outline" onClick={stepOnce}>
            Step +1
          </Button>
          <Button type="button" variant="outline" onClick={randomize}>
            <RefreshCw className="h-4 w-4" />
            Random
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRunning(false)
              setGeneration(0)
              setGrid(makePresetGrid("glider"))
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Glider
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRunning(false)
              setGeneration(0)
              setGrid(makePresetGrid("pulsar"))
            }}
          >
            Pulsar
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRunning(false)
              setGeneration(0)
              setGrid(new Array<boolean>(GRID_SIZE * GRID_SIZE).fill(false))
            }}
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Simulation Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="font-mono">
                  Gen: {generation}
                </Badge>
                <Badge variant="secondary" className="font-mono">
                  Alive: {aliveCount}
                </Badge>
              </div>
              <div className="space-y-2">
                <Label>Step Delay: {speedMs}ms</Label>
                <Slider
                  value={[speedMs]}
                  min={50}
                  max={600}
                  step={10}
                  onValueChange={([v]) => setSpeedMs(v)}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="gol-wrap">Wrap grid edges (toroidal)</Label>
                <Switch
                  id="gol-wrap"
                  checked={wrapEdges}
                  onCheckedChange={setWrapEdges}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Grid ({GRID_SIZE}×{GRID_SIZE})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <div
                className="grid w-full max-w-[384px] rounded border"
                style={{
                  gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                  aspectRatio: "1 / 1",
                }}
              >
                {grid.map((alive, idx) => (
                  <Button
                    variant="bare"
                    size="bare"
                    key={idx}
                    type="button"
                    aria-label={`Cell ${idx}`}
                    onClick={() => toggleCell(idx)}
                    className={`border-border/25 border-[0.5px] transition-colors ${
                      alive ? "bg-primary" : "bg-transparent"
                    }`}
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

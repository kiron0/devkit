"use client"

import { useMemo, useRef, useState, type PointerEvent } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  cubicBezierEasing,
  EASING_PRESETS,
  formatCubicBezier,
  parseCubicBezier,
  toLinearEasing,
  type BezierPoints,
} from "@/lib/tools/calc-tools"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Play } from "@/components/icons"

const SIZE = 260
const PAD = 20
const Y_MIN = -0.6
const Y_MAX = 1.6
const HEIGHT = SIZE * (Y_MAX - Y_MIN)

const toSvg = (x: number, y: number) => ({
  x: PAD + x * SIZE,
  y: PAD + (Y_MAX - y) * SIZE,
})

const round = (n: number) => Math.round(n * 100) / 100

export function CubicBezierEditor() {
  const [points, setPoints] = useState<BezierPoints>([0.65, 0, 0.35, 1])
  const [text, setText] = useState(formatCubicBezier([0.65, 0, 0.35, 1]))
  const [duration, setDuration] = useState(800)
  const [played, setPlayed] = useState(false)
  const [steps, setSteps] = useState(20)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<0 | 1 | null>(null)

  const apply = (next: BezierPoints) => {
    setPoints(next)
    setText(formatCubicBezier(next))
  }

  const curvePath = useMemo(() => {
    const fn = cubicBezierEasing(points)
    const segs: string[] = []
    for (let i = 0; i <= 60; i++) {
      const x = i / 60
      const p = toSvg(x, fn(x))
      segs.push(`${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    }
    return segs.join(" ")
  }, [points])

  const css = formatCubicBezier(points)
  const linear = useMemo(() => toLinearEasing(points, steps), [points, steps])
  const p0 = toSvg(0, 0)
  const p3 = toSvg(1, 1)
  const c1 = toSvg(points[0], points[1])
  const c2 = toSvg(points[2], points[3])

  const handleMove = (e: PointerEvent<SVGSVGElement>) => {
    const which = dragRef.current
    const svg = svgRef.current
    if (which === null || !svg) return
    const rect = svg.getBoundingClientRect()
    const scale = (SIZE + PAD * 2) / rect.width
    const sx = (e.clientX - rect.left) * scale
    const sy = (e.clientY - rect.top) * scale
    const x = round(Math.min(1, Math.max(0, (sx - PAD) / SIZE)))
    const y = round(Math.min(Y_MAX, Math.max(Y_MIN, Y_MAX - (sy - PAD) / SIZE)))
    const next: BezierPoints = [...points]
    next[which * 2] = x
    next[which * 2 + 1] = y
    apply(next)
  }

  const startDrag = (which: 0 | 1) => (e: PointerEvent<SVGCircleElement>) => {
    dragRef.current = which
    svgRef.current?.setPointerCapture(e.pointerId)
  }

  const handleKey = (which: 0 | 1, key: string) => {
    const delta = 0.01
    const next: BezierPoints = [...points]
    const xi = which * 2
    const yi = xi + 1
    if (key === "ArrowLeft") next[xi] = round(Math.max(0, next[xi] - delta))
    else if (key === "ArrowRight")
      next[xi] = round(Math.min(1, next[xi] + delta))
    else if (key === "ArrowUp")
      next[yi] = round(Math.min(Y_MAX, next[yi] + delta))
    else if (key === "ArrowDown")
      next[yi] = round(Math.max(Y_MIN, next[yi] - delta))
    else return
    apply(next)
  }

  const features = getCommonFeatures([
    "REAL_TIME",
    "COPY_READY",
    "CUSTOMIZABLE",
  ])
  const snippets = [
    { label: "cubic-bezier()", value: css },
    {
      label: "transition",
      value: `transition: transform ${duration}ms ${css};`,
    },
    { label: "Tailwind", value: `ease-[${css.replace(/\s/g, "")}]` },
  ]

  return (
    <ToolLayout
      title="Cubic Bezier Easing Editor"
      description="Drag control points to shape a CSS easing curve, preview it against linear motion, and copy cubic-bezier(), linear(), transition, and Tailwind values"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[auto_1fr]">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Curve</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SIZE + PAD * 2} ${HEIGHT + PAD * 2}`}
                className="w-full max-w-[300px] touch-none select-none"
                onPointerMove={handleMove}
                onPointerUp={() => (dragRef.current = null)}
                onPointerCancel={() => (dragRef.current = null)}
                role="group"
                aria-label="Bezier curve editor"
              >
                <rect
                  x={PAD}
                  y={toSvg(0, 1).y}
                  width={SIZE}
                  height={SIZE}
                  className="fill-muted/60 stroke-border"
                />
                <line
                  x1={p0.x}
                  y1={p0.y}
                  x2={p3.x}
                  y2={p3.y}
                  className="stroke-border"
                  strokeDasharray="4 4"
                />
                <line
                  x1={p0.x}
                  y1={p0.y}
                  x2={c1.x}
                  y2={c1.y}
                  className="stroke-muted-foreground"
                  strokeWidth={1.5}
                />
                <line
                  x1={p3.x}
                  y1={p3.y}
                  x2={c2.x}
                  y2={c2.y}
                  className="stroke-muted-foreground"
                  strokeWidth={1.5}
                />
                <path
                  d={curvePath}
                  className="stroke-foreground"
                  strokeWidth={3}
                  fill="none"
                  strokeLinecap="round"
                />
                <circle cx={p0.x} cy={p0.y} r={4} className="fill-foreground" />
                <circle cx={p3.x} cy={p3.y} r={4} className="fill-foreground" />
                {([0, 1] as const).map((which) => {
                  const c = which === 0 ? c1 : c2
                  return (
                    <circle
                      key={which}
                      cx={c.x}
                      cy={c.y}
                      r={9}
                      tabIndex={0}
                      role="slider"
                      aria-label={`Control point ${which + 1}`}
                      aria-valuetext={`x ${points[which * 2]}, y ${points[which * 2 + 1]}`}
                      className="fill-primary stroke-background focus-visible:stroke-ring cursor-grab outline-none active:cursor-grabbing"
                      strokeWidth={3}
                      onPointerDown={startDrag(which)}
                      onKeyDown={(e) => {
                        if (e.key.startsWith("Arrow")) {
                          e.preventDefault()
                          handleKey(which, e.key)
                        }
                      }}
                    />
                  )
                })}
              </svg>
              <p className="text-muted-foreground mt-2 text-xs">
                Drag the handles, or focus one and use arrow keys.
              </p>
            </CardContent>
          </Card>

          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Value</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <Input
                  aria-label="cubic-bezier value"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value)
                    const parsed = parseCubicBezier(e.target.value)
                    if (parsed) setPoints(parsed)
                  }}
                  className="font-mono"
                  aria-invalid={!parseCubicBezier(text)}
                />
                <div className="space-y-2">
                  {snippets.map((s) => (
                    <div
                      key={s.label}
                      className="flex items-center gap-3 rounded-md border p-2.5"
                    >
                      <span className="text-muted-foreground w-24 shrink-0 text-xs">
                        {s.label}
                      </span>
                      <code className="min-w-0 flex-1 font-mono text-xs break-all">
                        {s.value}
                      </code>
                      <CopyButton text={s.value} />
                    </div>
                  ))}
                  <div className="flex items-center gap-3 rounded-md border p-2.5">
                    <span className="text-muted-foreground w-24 shrink-0 text-xs">
                      linear()
                    </span>
                    <code className="line-clamp-2 min-w-0 flex-1 font-mono text-xs break-all">
                      {linear}
                    </code>
                    <CopyButton text={linear} />
                  </div>
                  <div className="flex items-center gap-3">
                    <Label
                      htmlFor="bz-steps"
                      className="text-muted-foreground w-24 shrink-0 text-xs"
                    >
                      linear() stops
                    </Label>
                    <Slider
                      id="bz-steps"
                      value={[steps]}
                      min={5}
                      max={60}
                      step={1}
                      onValueChange={([v]) => setSteps(v)}
                    />
                    <span className="w-8 text-right font-mono text-xs">
                      {steps}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="text-lg">Preview</CardTitle>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setPlayed((p) => !p)}
                  >
                    <Play className="h-4 w-4" />
                    Play
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                {[
                  { label: "Curve", timing: css },
                  { label: "Linear", timing: "linear" },
                ].map((track) => (
                  <div key={track.label} className="space-y-1">
                    <span className="text-muted-foreground text-xs">
                      {track.label}
                    </span>
                    <div className="bg-muted relative h-8 rounded-md">
                      <div
                        className="bg-primary absolute top-1 h-6 w-6 rounded"
                        style={{
                          left: played ? "calc(100% - 1.75rem)" : "0.25rem",
                          transition: `left ${duration}ms ${track.timing}`,
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-3">
                  <Label
                    htmlFor="bz-duration"
                    className="text-muted-foreground w-24 shrink-0 text-xs"
                  >
                    Duration
                  </Label>
                  <Slider
                    id="bz-duration"
                    value={[duration]}
                    min={200}
                    max={3000}
                    step={50}
                    onValueChange={([v]) => setDuration(v)}
                  />
                  <span className="w-16 text-right font-mono text-xs">
                    {duration}ms
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Presets</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-0">
            {EASING_PRESETS.map((p) => (
              <Button
                key={p.name}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => apply(p.value)}
                className="font-mono text-xs"
              >
                {p.name}
              </Button>
            ))}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

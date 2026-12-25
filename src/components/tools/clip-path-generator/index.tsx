"use client"

import { useRef, useState, type PointerEvent } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  CLIP_PRESETS,
  formatCircle,
  formatEllipse,
  formatInset,
  formatPolygon,
  insertMidpoint,
  parsePolygon,
  snap,
  type Point,
} from "@/lib/tools/clip-path"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Plus, Trash2, Upload } from "@/components/icons"

type Mode = "polygon" | "circle" | "ellipse" | "inset"

const BACKGROUND =
  "linear-gradient(135deg, #0ea5e9 0%, #6366f1 45%, #ec4899 100%)"

function SliderRow({
  id,
  label,
  value,
  onChange,
  max = 100,
  unit = "%",
}: {
  id: string
  label: string
  value: number
  onChange: (n: number) => void
  max?: number
  unit?: string
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <Label htmlFor={id}>{label}</Label>
        <span className="font-mono text-xs">
          {value}
          {unit}
        </span>
      </div>
      <Slider
        id={id}
        value={[value]}
        min={0}
        max={max}
        step={1}
        onValueChange={([v]) => onChange(v)}
      />
    </div>
  )
}

export function ClipPathGenerator() {
  const [mode, setMode] = useState<Mode>("polygon")
  const [points, setPoints] = useState<Point[]>(
    CLIP_PRESETS.find((p) => p.id === "hexagon")!.points
  )
  const [selected, setSelected] = useState(0)
  const [snapOn, setSnapOn] = useState(true)
  const [showOutside, setShowOutside] = useState(true)
  const [circle, setCircle] = useState({ r: 45, x: 50, y: 50 })
  const [ellipse, setEllipse] = useState({ rx: 45, ry: 30, x: 50, y: 50 })
  const [inset, setInset] = useState({ t: 10, r: 10, b: 10, l: 10, round: 16 })
  const [image, setImage] = useState<string | null>(null)
  const [pasted, setPasted] = useState("")
  const boxRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<number | null>(null)

  const value =
    mode === "polygon"
      ? formatPolygon(points)
      : mode === "circle"
        ? formatCircle(circle.r, circle.x, circle.y)
        : mode === "ellipse"
          ? formatEllipse(ellipse.rx, ellipse.ry, ellipse.x, ellipse.y)
          : formatInset(inset.t, inset.r, inset.b, inset.l, inset.round)
  const css = `clip-path: ${value};`

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const idx = dragRef.current
    const box = boxRef.current
    if (idx === null || !box) return
    const rect = box.getBoundingClientRect()
    const x = Math.min(
      100,
      Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)
    )
    const y = Math.min(
      100,
      Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)
    )
    setPoints((ps) =>
      ps.map((p, i) =>
        i === idx ? [snap(x, snapOn ? 5 : 0), snap(y, snapOn ? 5 : 0)] : p
      )
    )
  }

  const nudge = (idx: number, key: string) => {
    const step = snapOn ? 5 : 1
    const delta: Record<string, Point> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const d = delta[key]
    if (!d) return false
    setPoints((ps) =>
      ps.map((p, i) =>
        i === idx
          ? [
              Math.min(100, Math.max(0, p[0] + d[0])),
              Math.min(100, Math.max(0, p[1] + d[1])),
            ]
          : p
      )
    )
    return true
  }

  const features = getCommonFeatures([
    "REAL_TIME",
    "COPY_READY",
    "CUSTOMIZABLE",
  ])
  const bg = image ? `center / cover no-repeat url("${image}")` : BACKGROUND

  return (
    <ToolLayout
      title="CSS clip-path Generator"
      description="Shape elements with polygon, circle, ellipse, or inset clip paths: start from presets, drag points with snapping, preview on your own image, and copy the CSS"
    >
      <div className="space-y-6">
        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <TabsList>
            <TabsTrigger value="polygon">Polygon</TabsTrigger>
            <TabsTrigger value="circle">Circle</TabsTrigger>
            <TabsTrigger value="ellipse">Ellipse</TabsTrigger>
            <TabsTrigger value="inset">Inset</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardContent className="pt-6">
              <div
                ref={boxRef}
                className="relative mx-auto aspect-square w-full max-w-[420px] touch-none select-none"
                onPointerMove={handleMove}
                onPointerUp={() => (dragRef.current = null)}
                onPointerCancel={() => (dragRef.current = null)}
              >
                {showOutside && (
                  <div
                    className="absolute inset-0 rounded-sm opacity-20"
                    style={{ background: bg }}
                  />
                )}
                <div
                  className="absolute inset-0"
                  style={{ background: bg, clipPath: value }}
                />
                {mode === "polygon" &&
                  points.map((p, i) => (
                    <Button
                      variant="bare"
                      size="bare"
                      key={i}
                      type="button"
                      aria-label={`Point ${i + 1} at ${p[0]}% ${p[1]}%`}
                      onPointerDown={(e) => {
                        dragRef.current = i
                        setSelected(i)
                        boxRef.current?.setPointerCapture(e.pointerId)
                      }}
                      onKeyDown={(e) => {
                        if (nudge(i, e.key)) e.preventDefault()
                      }}
                      onFocus={() => setSelected(i)}
                      className={`absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-white shadow outline-none active:cursor-grabbing ${i === selected ? "bg-foreground ring-ring ring-2" : "bg-black/70"} focus-visible:ring-2`}
                      style={{ left: `${p[0]}%`, top: `${p[1]}%` }}
                    />
                  ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-sm">
                {mode === "polygon" && (
                  <div className="flex items-center gap-2">
                    <Switch
                      id="cp-snap"
                      checked={snapOn}
                      onCheckedChange={setSnapOn}
                    />
                    <Label htmlFor="cp-snap">Snap to 5%</Label>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Switch
                    id="cp-outside"
                    checked={showOutside}
                    onCheckedChange={setShowOutside}
                  />
                  <Label htmlFor="cp-outside">Show clipped area</Label>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <label className="cursor-pointer">
                    <Upload className="h-4 w-4" />
                    Preview image
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        if (image) URL.revokeObjectURL(image)
                        setImage(URL.createObjectURL(f))
                      }}
                    />
                  </label>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">CSS</CardTitle>
                  <CopyButton text={css} />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <code className="bg-muted block rounded-md p-3 font-mono text-xs break-all">
                  {css}
                </code>
              </CardContent>
            </Card>

            {mode === "polygon" && (
              <>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Shapes</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2 pt-0">
                    {CLIP_PRESETS.map((p) => (
                      <Button
                        variant="bare"
                        size="bare"
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPoints(p.points)
                          setSelected(0)
                        }}
                        className="hover:bg-accent flex flex-col items-center gap-1 rounded-md border p-2 text-xs"
                        aria-label={p.label}
                      >
                        <span
                          className="bg-foreground block h-8 w-8"
                          style={{ clipPath: formatPolygon(p.points) }}
                        />
                        {p.label}
                      </Button>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-lg">
                        Points ({points.length})
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setPoints(insertMidpoint(points, selected))
                            setSelected(selected + 1)
                          }}
                        >
                          <Plus className="h-4 w-4" />
                          After #{selected + 1}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={points.length <= 3}
                          onClick={() => {
                            setPoints(points.filter((_, i) => i !== selected))
                            setSelected(Math.max(0, selected - 1))
                          }}
                        >
                          <Trash2 className="h-4 w-4" />#{selected + 1}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <div className="flex gap-2">
                      <Input
                        aria-label="Paste a polygon()"
                        value={pasted}
                        onChange={(e) => setPasted(e.target.value)}
                        placeholder="polygon(50% 0%, 100% 100%, 0% 100%)"
                        className="font-mono text-xs"
                      />
                      <Button
                        variant="outline"
                        disabled={!parsePolygon(pasted)}
                        onClick={() => {
                          const p = parsePolygon(pasted)
                          if (p) {
                            setPoints(p)
                            setSelected(0)
                            setPasted("")
                          }
                        }}
                      >
                        Load
                      </Button>
                    </div>
                    <p className="text-muted-foreground text-xs">
                      Drag points on the preview, or focus one and use arrow
                      keys.
                    </p>
                  </CardContent>
                </Card>
              </>
            )}

            {mode === "circle" && (
              <Card>
                <CardContent className="space-y-4 pt-6">
                  <SliderRow
                    id="cp-r"
                    label="Radius"
                    value={circle.r}
                    onChange={(r) => setCircle({ ...circle, r })}
                    max={75}
                  />
                  <SliderRow
                    id="cp-cx"
                    label="Center X"
                    value={circle.x}
                    onChange={(x) => setCircle({ ...circle, x })}
                  />
                  <SliderRow
                    id="cp-cy"
                    label="Center Y"
                    value={circle.y}
                    onChange={(y) => setCircle({ ...circle, y })}
                  />
                </CardContent>
              </Card>
            )}
            {mode === "ellipse" && (
              <Card>
                <CardContent className="space-y-4 pt-6">
                  <SliderRow
                    id="cp-rx"
                    label="Radius X"
                    value={ellipse.rx}
                    onChange={(rx) => setEllipse({ ...ellipse, rx })}
                  />
                  <SliderRow
                    id="cp-ry"
                    label="Radius Y"
                    value={ellipse.ry}
                    onChange={(ry) => setEllipse({ ...ellipse, ry })}
                  />
                  <SliderRow
                    id="cp-ex"
                    label="Center X"
                    value={ellipse.x}
                    onChange={(x) => setEllipse({ ...ellipse, x })}
                  />
                  <SliderRow
                    id="cp-ey"
                    label="Center Y"
                    value={ellipse.y}
                    onChange={(y) => setEllipse({ ...ellipse, y })}
                  />
                </CardContent>
              </Card>
            )}
            {mode === "inset" && (
              <Card>
                <CardContent className="space-y-4 pt-6">
                  <SliderRow
                    id="cp-it"
                    label="Top"
                    value={inset.t}
                    onChange={(t) => setInset({ ...inset, t })}
                    max={50}
                  />
                  <SliderRow
                    id="cp-ir"
                    label="Right"
                    value={inset.r}
                    onChange={(r) => setInset({ ...inset, r })}
                    max={50}
                  />
                  <SliderRow
                    id="cp-ib"
                    label="Bottom"
                    value={inset.b}
                    onChange={(b) => setInset({ ...inset, b })}
                    max={50}
                  />
                  <SliderRow
                    id="cp-il"
                    label="Left"
                    value={inset.l}
                    onChange={(l) => setInset({ ...inset, l })}
                    max={50}
                  />
                  <SliderRow
                    id="cp-round"
                    label="Corner radius"
                    value={inset.round}
                    onChange={(round) => setInset({ ...inset, round })}
                    max={120}
                    unit="px"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

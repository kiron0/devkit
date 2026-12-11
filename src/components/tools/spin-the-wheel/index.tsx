"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { csprngInt } from "@/lib/tools/interactive-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Play, RotateCcw } from "@/components/icons"

const SLICE_COLORS = [
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#16a34a",
  "#0891b2",
  "#ca8a04",
  "#4f46e5",
]

const DEFAULT_ENTRIES = `Alice
Bob
Charlie
Diana
Ethan
Fiona`

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1"
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`
}

export function SpinTheWheel() {
  const [rawEntries, setRawEntries] = useState(DEFAULT_ENTRIES)
  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [winner, setWinner] = useState<string | null>(null)
  const [history, setHistory] = useState<string[]>([])
  const spinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current)
    }
  }, [])

  const entries = useMemo(
    () =>
      rawEntries
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 24),
    [rawEntries]
  )

  const spin = () => {
    if (entries.length === 0 || isSpinning) return
    const idx = csprngInt(entries.length)
    const sliceDeg = 360 / entries.length
    const sliceCenter = idx * sliceDeg + sliceDeg / 2
    const targetMod = (360 - sliceCenter) % 360
    const nextRotation = rotation - (rotation % 360) + 360 * 5 + targetMod

    setIsSpinning(true)
    setRotation(nextRotation)

    if (spinTimerRef.current) clearTimeout(spinTimerRef.current)
    spinTimerRef.current = setTimeout(() => {
      const picked = entries[idx]
      setWinner(picked)
      setHistory((prev) => [picked, ...prev.slice(0, 14)])
      setIsSpinning(false)
    }, 1500)
  }

  const features = getCommonFeatures(["PRIVACY", "CUSTOMIZABLE", "REAL_TIME"])

  return (
    <ToolLayout
      title="Spin the Wheel"
      description="Fair CSPRNG random decision wheel for standups, giveaways, and team picks completely in your browser"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            type="button"
            onClick={spin}
            disabled={entries.length === 0 || isSpinning}
          >
            <Play className="h-4 w-4" />
            {isSpinning ? "Spinning..." : "Spin Wheel"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRawEntries(DEFAULT_ENTRIES)
              setWinner(null)
              setHistory([])
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Wheel</CardTitle>
                {winner && <Badge variant="default">Winner: {winner}</Badge>}
              </div>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="relative flex items-center justify-center">
                <div
                  className="border-t-foreground absolute -top-2 z-10 h-0 w-0 border-x-8 border-t-[14px] border-x-transparent"
                  aria-hidden="true"
                />
                <svg
                  viewBox="0 0 300 300"
                  className="h-64 w-64 transition-transform duration-[1500ms] ease-out"
                  style={{ transform: `rotate(${rotation}deg)` }}
                >
                  {entries.length === 0 ? (
                    <circle cx="150" cy="150" r="140" fill="#334155" />
                  ) : entries.length === 1 ? (
                    <g>
                      <circle
                        cx="150"
                        cy="150"
                        r="140"
                        fill={SLICE_COLORS[0]}
                      />
                      <text
                        x="150"
                        y="154"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="14"
                        fontWeight="600"
                      >
                        {entries[0].slice(0, 14)}
                      </text>
                    </g>
                  ) : (
                    entries.map((label, i) => {
                      const sliceDeg = 360 / entries.length
                      const start = i * sliceDeg
                      const end = start + sliceDeg
                      const mid = start + sliceDeg / 2
                      const pos = polarToCartesian(150, 150, 92, mid)
                      return (
                        <g key={`${label}-${i}`}>
                          <path
                            d={describeSlice(150, 150, 140, start, end)}
                            fill={SLICE_COLORS[i % SLICE_COLORS.length]}
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                          <text
                            x={pos.x}
                            y={pos.y}
                            fill="#ffffff"
                            fontSize="11"
                            fontWeight="600"
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            {label.slice(0, 12)}
                          </text>
                        </g>
                      )
                    })
                  )}
                  <circle cx="150" cy="150" r="14" fill="#ffffff" />
                </svg>
              </div>
              {winner && (
                <div className="bg-primary/10 border-primary/20 rounded-md border px-4 py-2 text-sm font-medium">
                  Selected: <span className="font-semibold">{winner}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Entries ({entries.length}/24)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={rawEntries}
                onChange={(e) => setRawEntries(e.target.value)}
                placeholder="One option per line..."
                className="min-h-[180px] font-mono text-sm"
              />
              {history.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-muted-foreground text-xs font-medium">
                    Recent Picks
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {history.map((item, idx) => (
                      <Badge key={`${item}-${idx}`} variant="secondary">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

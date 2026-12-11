"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { computeDftMagnitudes } from "@/lib/tools/interactive-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { FeatureGrid, ToolLayout } from "@/components/common"

interface Harmonic {
  freq: number
  amp: number
}

const SAMPLE_COUNT = 128

const PRESETS: Record<string, Harmonic[]> = {
  sine: [
    { freq: 3, amp: 1 },
    { freq: 6, amp: 0 },
    { freq: 9, amp: 0 },
  ],
  square: [
    { freq: 2, amp: 1 },
    { freq: 6, amp: 0.33 },
    { freq: 10, amp: 0.2 },
  ],
  chord: [
    { freq: 3, amp: 0.7 },
    { freq: 5, amp: 0.5 },
    { freq: 8, amp: 0.4 },
  ],
}

export function FourierTransformVisualizer() {
  const [harmonics, setHarmonics] = useState<Harmonic[]>(PRESETS.chord)

  const { samples, spectrum, wavePath } = useMemo(() => {
    const pts: number[] = []
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const t = i / SAMPLE_COUNT
      let sum = 0
      for (const h of harmonics) {
        sum += h.amp * Math.sin(2 * Math.PI * h.freq * t)
      }
      pts.push(sum)
    }

    const maxAbs = Math.max(1, ...pts.map(Math.abs))
    const path = pts
      .map((y, i) => {
        const px = (i / (SAMPLE_COUNT - 1)) * 400
        const py = 75 - (y / maxAbs) * 60
        return `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`
      })
      .join(" ")

    const dft = computeDftMagnitudes(pts, 24)
    return { samples: pts, spectrum: dft, wavePath: path }
  }, [harmonics])

  const updateHarmonic = (idx: number, patch: Partial<Harmonic>) => {
    setHarmonics((prev) =>
      prev.map((h, i) => (i === idx ? { ...h, ...patch } : h))
    )
  }

  const maxMag = Math.max(0.1, ...spectrum.map((b) => b.magnitude))
  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Fourier Transform Visualizer"
      description="Synthesize multi-harmonic waveforms and inspect their real-time Discrete Fourier Transform (DFT) frequency magnitude spectrum"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setHarmonics(PRESETS.sine)}
          >
            Pure Sine
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setHarmonics(PRESETS.square)}
          >
            Square Approx
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setHarmonics(PRESETS.chord)}
          >
            3-Tone Chord
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Signal Harmonics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {harmonics.map((h, i) => (
                <div
                  key={i}
                  className="space-y-2 border-b pb-3 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <Label>Harmonic {i + 1}</Label>
                    <Badge variant="outline" className="font-mono">
                      f={h.freq} · A={h.amp.toFixed(2)}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <span className="text-muted-foreground text-xs">
                      Frequency (cycles): {h.freq}
                    </span>
                    <Slider
                      value={[h.freq]}
                      min={1}
                      max={20}
                      step={1}
                      onValueChange={([v]) => updateHarmonic(i, { freq: v })}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-muted-foreground text-xs">
                      Amplitude: {h.amp.toFixed(2)}
                    </span>
                    <Slider
                      value={[h.amp]}
                      min={0}
                      max={1}
                      step={0.05}
                      onValueChange={([v]) => updateHarmonic(i, { amp: v })}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Time-Domain Waveform ({samples.length} samples)
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <svg
                  viewBox="0 0 400 150"
                  className="bg-secondary/20 w-full rounded-md border"
                  aria-label="Waveform plot"
                >
                  <line
                    x1="0"
                    y1="75"
                    x2="400"
                    y2="75"
                    stroke="currentColor"
                    strokeOpacity="0.2"
                  />
                  <path
                    d={wavePath}
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="2.2"
                  />
                </svg>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">
                  Frequency Magnitude Spectrum (DFT)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <svg
                  viewBox="0 0 400 150"
                  className="bg-secondary/20 w-full rounded-md border"
                  aria-label="Frequency spectrum"
                >
                  {spectrum.map((bin, idx) => {
                    const barW = 400 / spectrum.length - 4
                    const barH = (bin.magnitude / maxMag) * 115
                    const x = idx * (400 / spectrum.length) + 2
                    const y = 132 - barH
                    return (
                      <g key={bin.bin}>
                        <rect
                          x={x}
                          y={y}
                          width={Math.max(2, barW)}
                          height={Math.max(1, barH)}
                          rx="2"
                          fill="hsl(var(--primary))"
                        />
                        {bin.bin % 2 === 0 && (
                          <text
                            x={x + barW / 2}
                            y="145"
                            textAnchor="middle"
                            fontSize="8"
                            fill="currentColor"
                            opacity="0.7"
                          >
                            {bin.bin}
                          </text>
                        )}
                      </g>
                    )
                  })}
                </svg>
              </CardContent>
            </Card>
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

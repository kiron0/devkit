"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { Badge } from "@/components/ui/badge"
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
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Pause, Play } from "@/components/icons"

export function Metronome() {
  const [bpm, setBpm] = useState(120)
  const [beatsPerMeasure, setBeatsPerMeasure] = useState(4)
  const [accentDownbeat, setAccentDownbeat] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentBeat, setCurrentBeat] = useState(0)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const beatRef = useRef(0)
  const tapTimesRef = useRef<number[]>([])

  const triggerClick = useCallback(
    (isDownbeat: boolean) => {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext
        if (!Ctx) return
        const ctx = audioCtxRef.current ?? new Ctx()
        audioCtxRef.current = ctx
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = "triangle"
        osc.frequency.setValueAtTime(
          isDownbeat && accentDownbeat ? 1200 : 800,
          ctx.currentTime
        )
        gain.gain.setValueAtTime(
          isDownbeat && accentDownbeat ? 0.35 : 0.2,
          ctx.currentTime
        )
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.06)
      } catch {
        // Ignore blocked audio context
      }
    },
    [accentDownbeat]
  )

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {})
      }
    }
  }, [])

  useEffect(() => {
    if (!isPlaying) return
    const safeBpm = Math.max(30, Math.min(280, bpm))
    const intervalMs = Math.round(60000 / safeBpm)

    const tick = () => {
      const nextBeat = (beatRef.current % beatsPerMeasure) + 1
      beatRef.current = nextBeat
      setCurrentBeat(nextBeat)
      triggerClick(nextBeat === 1)
    }

    const first = setTimeout(tick, 0)
    const id = setInterval(tick, intervalMs)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [isPlaying, bpm, beatsPerMeasure, triggerClick])

  const handleToggle = () => {
    if (isPlaying) {
      setIsPlaying(false)
      setCurrentBeat(0)
      beatRef.current = 0
    } else {
      beatRef.current = 0
      setIsPlaying(true)
    }
  }

  const handleTapTempo = () => {
    const now = performance.now()
    const recent = tapTimesRef.current.filter((t) => now - t < 2500)
    recent.push(now)
    tapTimesRef.current = recent.slice(-6)
    if (tapTimesRef.current.length >= 2) {
      let total = 0
      for (let i = 1; i < tapTimesRef.current.length; i++) {
        total += tapTimesRef.current[i] - tapTimesRef.current[i - 1]
      }
      const avgMs = total / (tapTimesRef.current.length - 1)
      if (avgMs > 0) {
        setBpm(Math.max(30, Math.min(280, Math.round(60000 / avgMs))))
      }
    }
  }

  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Metronome"
      description="Precision Web Audio metronome with 30–280 BPM tempo control, tap tempo, time signatures, and accented downbeats"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Tempo & Playback</CardTitle>
                <Badge variant="outline" className="font-mono">
                  {bpm} BPM
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex justify-center gap-3 py-4">
                {Array.from({ length: beatsPerMeasure }, (_, idx) => {
                  const beatNum = idx + 1
                  const active = isPlaying && currentBeat === beatNum
                  return (
                    <div
                      key={beatNum}
                      className={`flex h-12 w-12 items-center justify-center rounded-full border font-mono text-sm font-semibold transition-colors ${
                        active
                          ? beatNum === 1 && accentDownbeat
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-foreground text-background border-foreground"
                          : "bg-secondary/40 text-muted-foreground border-border"
                      }`}
                    >
                      {beatNum}
                    </div>
                  )
                })}
              </div>

              <div className="space-y-2">
                <Label htmlFor="met-bpm">Beats Per Minute (30–280)</Label>
                <Slider
                  value={[bpm]}
                  min={30}
                  max={280}
                  step={1}
                  onValueChange={([v]) => setBpm(v)}
                />
                <Input
                  id="met-bpm"
                  type="number"
                  min={30}
                  max={280}
                  value={bpm}
                  onChange={(e) =>
                    setBpm(
                      Math.max(30, Math.min(280, Number(e.target.value) || 120))
                    )
                  }
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={handleToggle}>
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                  {isPlaying ? "Stop" : "Start"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTapTempo}
                >
                  Tap Tempo
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Meter & Sound</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="met-meter">Time Signature</Label>
                <Select
                  value={String(beatsPerMeasure)}
                  onValueChange={(v) => setBeatsPerMeasure(Number(v))}
                >
                  <SelectTrigger id="met-meter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 / 4 (March)</SelectItem>
                    <SelectItem value="3">3 / 4 (Waltz)</SelectItem>
                    <SelectItem value="4">4 / 4 (Common)</SelectItem>
                    <SelectItem value="5">5 / 4 (Odd)</SelectItem>
                    <SelectItem value="6">6 / 8 (Compound)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Label htmlFor="met-accent">Accent first beat (downbeat)</Label>
                <Switch
                  id="met-accent"
                  checked={accentDownbeat}
                  onCheckedChange={setAccentDownbeat}
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {[60, 80, 100, 120, 140, 160].map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setBpm(preset)}
                  >
                    {preset} BPM
                  </Button>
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

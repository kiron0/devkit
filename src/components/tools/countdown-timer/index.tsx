"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Clock, Pause, Play, RotateCcw } from "@/components/icons"

function formatSeconds(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const hrs = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

function formatMs(ms: number): string {
  const totalCs = Math.floor(Math.max(0, ms) / 10)
  const cs = totalCs % 100
  const totalSec = Math.floor(totalCs / 100)
  const secs = totalSec % 60
  const mins = Math.floor(totalSec / 60)
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(cs).padStart(2, "0")}`
}

export function CountdownTimer() {
  const [hours, setHours] = useState(0)
  const [minutes, setMinutes] = useState(5)
  const [seconds, setSeconds] = useState(0)
  const [remaining, setRemaining] = useState(300)
  const [countdownRunning, setCountdownRunning] = useState(false)
  const [completed, setCompleted] = useState(false)

  const [swElapsed, setSwElapsed] = useState(0)
  const [swRunning, setSwRunning] = useState(false)
  const [laps, setLaps] = useState<number[]>([])
  const swStartRef = useRef(0)
  const swBaseRef = useRef(0)
  const audioCtxRef = useRef<AudioContext | null>(null)

  const playChime = useCallback(() => {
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
      osc.type = "sine"
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    } catch {
      // Audio playback blocked or unsupported
    }
  }, [])

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {})
      }
    }
  }, [])

  useEffect(() => {
    if (!countdownRunning) return
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setCountdownRunning(false)
          setCompleted(true)
          playChime()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [countdownRunning, playChime])

  useEffect(() => {
    if (!swRunning) return
    swStartRef.current = performance.now()
    const id = setInterval(() => {
      setSwElapsed(swBaseRef.current + (performance.now() - swStartRef.current))
    }, 40)
    return () => {
      clearInterval(id)
    }
  }, [swRunning])

  const applyDuration = (h: number, m: number, s: number) => {
    const safeH = Math.max(0, Math.min(99, Math.round(h || 0)))
    const safeM = Math.max(0, Math.min(59, Math.round(m || 0)))
    const safeS = Math.max(0, Math.min(59, Math.round(s || 0)))
    setHours(safeH)
    setMinutes(safeM)
    setSeconds(safeS)
    setCountdownRunning(false)
    setCompleted(false)
    setRemaining(safeH * 3600 + safeM * 60 + safeS)
  }

  const toggleStopwatch = () => {
    if (swRunning) {
      swBaseRef.current += performance.now() - swStartRef.current
      setSwElapsed(swBaseRef.current)
      setSwRunning(false)
    } else {
      setSwRunning(true)
    }
  }

  const resetStopwatch = () => {
    setSwRunning(false)
    swBaseRef.current = 0
    setSwElapsed(0)
    setLaps([])
  }

  const totalConfigured = Math.max(1, hours * 3600 + minutes * 60 + seconds)
  const progressPct = Math.round((remaining / totalConfigured) * 100)
  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Countdown Timer & Stopwatch"
      description="Run customizable countdown timers with audio alerts and a high-precision lap stopwatch directly in your browser"
    >
      <div className="space-y-6">
        <Tabs defaultValue="countdown">
          <TabsList>
            <TabsTrigger value="countdown">Countdown Timer</TabsTrigger>
            <TabsTrigger value="stopwatch">Stopwatch</TabsTrigger>
          </TabsList>

          <TabsContent value="countdown" className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { label: "1 min", m: 1 },
                { label: "5 min", m: 5 },
                { label: "10 min", m: 10 },
                { label: "15 min", m: 15 },
                { label: "30 min", m: 30 },
              ].map((p) => (
                <Button
                  key={p.label}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => applyDuration(0, p.m, 0)}
                >
                  {p.label}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Clock className="h-5 w-5" />
                      Timer
                    </CardTitle>
                    <Badge variant={completed ? "default" : "secondary"}>
                      {completed
                        ? "Finished"
                        : countdownRunning
                          ? "Running"
                          : "Paused"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="bg-secondary/30 rounded-lg border py-8 text-center font-mono text-5xl font-semibold tabular-nums">
                    {formatSeconds(remaining)}
                  </div>
                  <div className="bg-secondary h-2 overflow-hidden rounded-full">
                    <div
                      className="bg-primary h-full transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      onClick={() => {
                        if (remaining === 0) {
                          setRemaining(totalConfigured)
                          setCompleted(false)
                        }
                        setCountdownRunning((r) => !r)
                      }}
                    >
                      {countdownRunning ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                      {countdownRunning ? "Pause" : "Start"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => applyDuration(hours, minutes, seconds)}
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Custom Duration</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="cd-hours">Hours</Label>
                    <Input
                      id="cd-hours"
                      type="number"
                      min={0}
                      max={99}
                      value={hours}
                      onChange={(e) =>
                        applyDuration(Number(e.target.value), minutes, seconds)
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cd-minutes">Minutes</Label>
                    <Input
                      id="cd-minutes"
                      type="number"
                      min={0}
                      max={59}
                      value={minutes}
                      onChange={(e) =>
                        applyDuration(hours, Number(e.target.value), seconds)
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cd-seconds">Seconds</Label>
                    <Input
                      id="cd-seconds"
                      type="number"
                      min={0}
                      max={59}
                      value={seconds}
                      onChange={(e) =>
                        applyDuration(hours, minutes, Number(e.target.value))
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="stopwatch" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Stopwatch & Laps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="bg-secondary/30 rounded-lg border py-8 text-center font-mono text-5xl font-semibold tabular-nums">
                  {formatMs(swElapsed)}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" onClick={toggleStopwatch}>
                    {swRunning ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    {swRunning ? "Pause" : "Start"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!swRunning && swElapsed === 0}
                    onClick={() => setLaps((prev) => [swElapsed, ...prev])}
                  >
                    Lap
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetStopwatch}
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                </div>

                {laps.length > 0 && (
                  <div className="max-h-[200px] space-y-1.5 overflow-y-auto">
                    {laps.map((lapMs, idx) => (
                      <div
                        key={idx}
                        className="bg-secondary/20 flex justify-between rounded border px-3 py-1.5 font-mono text-xs"
                      >
                        <span>Lap {laps.length - idx}</span>
                        <span>{formatMs(lapMs)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

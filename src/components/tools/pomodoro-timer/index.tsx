"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Pause, Play, RotateCcw } from "@/components/icons"

type TimerMode = "focus" | "short" | "long"

const MODE_LABELS: Record<TimerMode, string> = {
  focus: "Focus",
  short: "Short Break",
  long: "Long Break",
}

export function PomodoroTimer() {
  const [durations, setDurations] = useState({ focus: 25, short: 5, long: 15 })
  const [mode, setMode] = useState<TimerMode>("focus")
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completedSessions, setCompletedSessions] = useState(0)

  const switchMode = (nextMode: TimerMode, customDurations = durations) => {
    setIsRunning(false)
    setMode(nextMode)
    setSecondsLeft(customDurations[nextMode] * 60)
  }

  useEffect(() => {
    if (!isRunning) return
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false)
          if (mode === "focus") {
            setCompletedSessions((s) => s + 1)
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [isRunning, mode])

  const updateDuration = (key: TimerMode, minutes: number) => {
    const safeMinutes = Math.max(1, Math.min(120, Math.round(minutes || 1)))
    const updated = { ...durations, [key]: safeMinutes }
    setDurations(updated)
    if (!isRunning && mode === key) {
      setSecondsLeft(safeMinutes * 60)
    }
  }

  const resetTimer = () => {
    setIsRunning(false)
    setSecondsLeft(durations[mode] * 60)
  }

  const skipPhase = () => {
    const nextMode: TimerMode =
      mode === "focus"
        ? (completedSessions + 1) % 4 === 0
          ? "long"
          : "short"
        : "focus"
    if (mode === "focus") {
      setCompletedSessions((s) => s + 1)
    }
    switchMode(nextMode)
  }

  const mins = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0")
  const secs = (secondsLeft % 60).toString().padStart(2, "0")
  const features = getCommonFeatures(["CUSTOMIZABLE", "REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Pomodoro Timer"
      description="Structured focus, short-break, and long-break timer with customizable interval durations and session tracking"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Timer</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant={isRunning ? "default" : "secondary"}>
                    {isRunning
                      ? "Running"
                      : secondsLeft === 0
                        ? "Completed"
                        : "Paused"}
                  </Badge>
                  <Badge variant="outline" className="font-mono">
                    Sessions: {completedSessions}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {(Object.keys(MODE_LABELS) as TimerMode[]).map((key) => (
                  <Button
                    key={key}
                    type="button"
                    variant={mode === key ? "default" : "outline"}
                    onClick={() => switchMode(key)}
                  >
                    {MODE_LABELS[key]}
                  </Button>
                ))}
              </div>

              <div className="bg-secondary/30 flex flex-col items-center justify-center rounded-xl border py-10">
                <div className="text-muted-foreground mb-2 text-sm font-medium">
                  {MODE_LABELS[mode]}
                </div>
                <div
                  data-testid="pomodoro-display"
                  className="font-mono text-6xl font-medium tracking-tight tabular-nums"
                >
                  {mins}:{secs}
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={() => setIsRunning((r) => !r)}>
                  {isRunning ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Start
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={resetTimer}>
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
                <Button variant="outline" onClick={skipPhase}>
                  Next Phase
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Interval Settings (min)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="focus-mins">Focus Minutes</Label>
                <Input
                  id="focus-mins"
                  type="number"
                  min={1}
                  max={120}
                  value={durations.focus}
                  onChange={(e) =>
                    updateDuration("focus", Number(e.target.value))
                  }
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="short-mins">Short Break Minutes</Label>
                <Input
                  id="short-mins"
                  type="number"
                  min={1}
                  max={60}
                  value={durations.short}
                  onChange={(e) =>
                    updateDuration("short", Number(e.target.value))
                  }
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="long-mins">Long Break Minutes</Label>
                <Input
                  id="long-mins"
                  type="number"
                  min={1}
                  max={90}
                  value={durations.long}
                  onChange={(e) =>
                    updateDuration("long", Number(e.target.value))
                  }
                  className="font-mono"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

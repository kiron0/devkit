"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Keyboard, RotateCcw } from "@/components/icons"

interface KeyEventSnapshot {
  key: string
  code: string
  keyCode: number
  location: number
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  repeat: boolean
}

const KEY_ROWS: Array<Array<{ label: string; code: string; width?: string }>> =
  [
    [
      { label: "`", code: "Backquote" },
      { label: "1", code: "Digit1" },
      { label: "2", code: "Digit2" },
      { label: "3", code: "Digit3" },
      { label: "4", code: "Digit4" },
      { label: "5", code: "Digit5" },
      { label: "6", code: "Digit6" },
      { label: "7", code: "Digit7" },
      { label: "8", code: "Digit8" },
      { label: "9", code: "Digit9" },
      { label: "0", code: "Digit0" },
      { label: "Backspace", code: "Backspace", width: "px-3" },
    ],
    [
      { label: "Tab", code: "Tab", width: "px-3" },
      { label: "Q", code: "KeyQ" },
      { label: "W", code: "KeyW" },
      { label: "E", code: "KeyE" },
      { label: "R", code: "KeyR" },
      { label: "T", code: "KeyT" },
      { label: "Y", code: "KeyY" },
      { label: "U", code: "KeyU" },
      { label: "I", code: "KeyI" },
      { label: "O", code: "KeyO" },
      { label: "P", code: "KeyP" },
    ],
    [
      { label: "A", code: "KeyA" },
      { label: "S", code: "KeyS" },
      { label: "D", code: "KeyD" },
      { label: "F", code: "KeyF" },
      { label: "G", code: "KeyG" },
      { label: "H", code: "KeyH" },
      { label: "J", code: "KeyJ" },
      { label: "K", code: "KeyK" },
      { label: "L", code: "KeyL" },
      { label: "Enter", code: "Enter", width: "px-3.5" },
    ],
    [
      { label: "Shift", code: "ShiftLeft", width: "px-3" },
      { label: "Z", code: "KeyZ" },
      { label: "X", code: "KeyX" },
      { label: "C", code: "KeyC" },
      { label: "V", code: "KeyV" },
      { label: "B", code: "KeyB" },
      { label: "N", code: "KeyN" },
      { label: "M", code: "KeyM" },
      { label: "Space", code: "Space", width: "px-8" },
    ],
  ]

const LOCATION_LABELS: Record<number, string> = {
  0: "Standard (0)",
  1: "Left (1)",
  2: "Right (2)",
  3: "Numpad (3)",
}

export function KeyboardInfoViewer() {
  const [lastKey, setLastKey] = useState<KeyEventSnapshot | null>(null)
  const [history, setHistory] = useState<KeyEventSnapshot[]>([])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const snap: KeyEventSnapshot = {
        key: e.key,
        code: e.code,
        keyCode: e.keyCode,
        location: e.location,
        altKey: e.altKey,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
        repeat: e.repeat,
      }
      setLastKey(snap)
      setHistory((prev) => [snap, ...prev].slice(0, 10))
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Keyboard Info Viewer"
      description="Press any key to inspect JavaScript KeyboardEvent properties (event.key, event.code, deprecated keyCode, location, and modifiers)"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            variant="outline"
            onClick={() => {
              setLastKey(null)
              setHistory([])
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset History
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Keyboard className="h-5 w-5" />
              Live Event Capture
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-0">
            {lastKey ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="bg-muted/40 rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">event.key</div>
                  <div
                    data-testid="kb-key"
                    className="mt-1 font-mono text-xl font-semibold"
                  >
                    {lastKey.key === " " ? '" " (Space)' : lastKey.key}
                  </div>
                </div>
                <div className="bg-muted/40 rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">
                    event.code
                  </div>
                  <div
                    data-testid="kb-code"
                    className="mt-1 font-mono text-xl font-semibold"
                  >
                    {lastKey.code}
                  </div>
                </div>
                <div className="bg-muted/40 rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">
                    event.keyCode
                  </div>
                  <div
                    data-testid="kb-keycode"
                    className="mt-1 font-mono text-xl font-semibold"
                  >
                    {lastKey.keyCode}
                  </div>
                </div>
                <div className="bg-muted/40 rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">location</div>
                  <div className="mt-1 font-mono text-base font-medium">
                    {LOCATION_LABELS[lastKey.location] ??
                      String(lastKey.location)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                Press any key or modifier combination on your keyboard to
                inspect its event fields.
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {[
                { label: "Shift", active: !!lastKey?.shiftKey },
                { label: "Ctrl", active: !!lastKey?.ctrlKey },
                { label: "Alt / Option", active: !!lastKey?.altKey },
                { label: "Meta / Cmd", active: !!lastKey?.metaKey },
                { label: "Repeat", active: !!lastKey?.repeat },
              ].map((m) => (
                <Badge
                  key={m.label}
                  variant={m.active ? "secondary" : "outline"}
                >
                  {m.label}: {m.active ? "ON" : "OFF"}
                </Badge>
              ))}
            </div>

            <div className="bg-muted/20 space-y-2 overflow-x-auto rounded-lg border p-4">
              {KEY_ROWS.map((row, idx) => (
                <div key={idx} className="flex justify-center gap-1.5">
                  {row.map((k) => {
                    const active = lastKey?.code === k.code
                    return (
                      <div
                        key={k.code}
                        data-keycode={k.code}
                        className={`flex h-9 min-w-[36px] items-center justify-center rounded border px-2 font-mono text-xs ${
                          k.width ?? ""
                        } ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-card-foreground"
                        }`}
                      >
                        {k.label}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>

            {history.length > 0 && (
              <div className="space-y-2">
                <div className="text-muted-foreground text-xs font-medium">
                  Recent Keys
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((item, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="font-mono text-xs"
                    >
                      {item.code || item.key} ({item.keyCode})
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  describeInstant,
  FALLBACK_ZONES,
  listTimeZones,
  wallTimeIn,
  zonedToInstant,
  zoneLabel,
} from "@/lib/tools/time-tools"
import { useClientValue } from "@/hooks/use-client-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Plus, Trash2 } from "@/components/icons"
import { WarningList } from "@/components/tools/shared/tool-panels"

let cachedZones: string[] | null = null
const getZones = () => (cachedZones ??= listTimeZones())
let cachedHome: string | null = null
const getHome = () =>
  (cachedHome ??= Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC")
let cachedNow: { date: string; time: string } | null = null
const getNow = () => {
  if (!cachedNow) {
    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, "0")
    cachedNow = {
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      time: `${pad(d.getHours())}:00`,
    }
  }
  return cachedNow
}

const getIsClient = () => true

const DEFAULT_TARGETS = [
  "UTC",
  "America/Los_Angeles",
  "America/New_York",
  "Europe/London",
  "Asia/Kolkata",
  "Asia/Tokyo",
]

function hourTone(h: number): string {
  if (h >= 9 && h < 17) return "bg-emerald-500/70"
  if ((h >= 7 && h < 9) || (h >= 17 && h < 21)) return "bg-amber-400/60"
  return "bg-muted"
}

export function TimezoneConverter() {
  const zones = useClientValue(getZones, FALLBACK_ZONES)
  const home = useClientValue(getHome, "UTC")
  const now = useClientValue(getNow, { date: "2026-01-01", time: "09:00" })
  const isClient = useClientValue(getIsClient, false)

  const [sourceZone, setSourceZone] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [targets, setTargets] = useState<string[]>(DEFAULT_TARGETS)
  const [adding, setAdding] = useState("")

  const src = sourceZone ?? home
  const d = date ?? now.date
  const t = time ?? now.time
  const validZone = zones.includes(src)

  const resolution = useMemo(() => {
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d)
    const tm = /^(\d{2}):(\d{2})$/.exec(t)
    if (!dm || !tm || !validZone) return null
    return zonedToInstant(src, {
      year: +dm[1],
      month: +dm[2],
      day: +dm[3],
      hour: +tm[1],
      minute: +tm[2],
    })
  }, [d, t, src, validZone])

  const allZones = useMemo(
    () => [src, ...targets.filter((z) => z !== src)],
    [src, targets]
  )
  const sourceWall = resolution ? wallTimeIn(src, resolution.instant) : null

  const rows = useMemo(() => {
    if (!resolution) return []
    return allZones.map((z) =>
      describeInstant(z, resolution.instant, sourceWall ?? undefined)
    )
  }, [allZones, resolution, sourceWall])

  const dayStart = useMemo(() => {
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d)
    if (!dm || !validZone) return null
    return zonedToInstant(src, {
      year: +dm[1],
      month: +dm[2],
      day: +dm[3],
      hour: 0,
      minute: 0,
    }).instant
  }, [d, src, validZone])

  const grid = useMemo(() => {
    if (!dayStart) return []
    return allZones.map((z) =>
      Array.from(
        { length: 24 },
        (_, h) => wallTimeIn(z, new Date(dayStart.getTime() + h * 3600000)).hour
      )
    )
  }, [allZones, dayStart])
  const overlap = grid.length
    ? Array.from({ length: 24 }, (_, h) =>
        grid.every((row) => row[h] >= 9 && row[h] < 17)
      )
    : []

  const addZone = () => {
    const z = adding.trim()
    if (zones.includes(z) && !targets.includes(z)) setTargets([...targets, z])
    setAdding("")
  }

  const summary = rows
    .map((r) => `${r.label}: ${r.time} ${r.weekday} ${r.date} (${r.offset})`)
    .join("\n")
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Time Zone Converter & Meeting Planner"
      description="Convert a date and time across any IANA time zone with correct daylight-saving handling, and find meeting hours that fall inside everyone's working day"
    >
      <div className="space-y-6">
        <datalist id="tz-list">
          {zones.map((z) => (
            <option key={z} value={z} />
          ))}
        </datalist>
        <Card>
          <CardContent className="grid grid-cols-1 gap-3 pt-6 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="tz-src">From time zone</Label>
              <Input
                id="tz-src"
                list="tz-list"
                value={src}
                onChange={(e) => setSourceZone(e.target.value)}
                className="font-mono [&::-webkit-calendar-picker-indicator]:hidden!"
                aria-invalid={!validZone}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tz-date">Date</Label>
              <Input
                id="tz-date"
                type="date"
                value={d}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tz-time">Time</Label>
              <Input
                id="tz-time"
                type="time"
                value={t}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                const w = wallTimeIn(src, new Date())
                const pad = (n: number) => String(n).padStart(2, "0")
                setDate(`${w.year}-${pad(w.month)}-${pad(w.day)}`)
                setTime(`${pad(w.hour)}:${pad(w.minute)}`)
              }}
              disabled={!validZone}
            >
              Now
            </Button>
          </CardContent>
        </Card>

        {!validZone && (
          <WarningList
            items={[
              `'${src}' is not a known IANA time zone; pick one from the list`,
            ]}
          />
        )}
        {resolution?.status === "gap" && (
          <WarningList
            items={[
              `${t} does not exist in ${src} on ${d} because clocks spring forward; showing the shifted time`,
            ]}
          />
        )}
        {resolution?.status === "ambiguous" && (
          <WarningList
            items={[
              `${t} happens twice in ${src} on ${d} because clocks fall back; showing the first occurrence`,
            ]}
          />
        )}

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg">Converted</CardTitle>
              <CopyButton text={summary} showText title="Copy all" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.zone} className="border-b last:border-b-0">
                      <td className="py-2 pr-3">
                        <div className="font-medium">
                          {r.label}{" "}
                          {i === 0 && <Badge variant="secondary">source</Badge>}
                        </div>
                        <div className="text-muted-foreground font-mono text-xs">
                          {r.zone}
                        </div>
                      </td>
                      <td className="py-2 pr-3 font-mono text-xl tabular-nums">
                        {r.time}
                      </td>
                      <td className="py-2 pr-3">
                        {r.weekday} {r.date}
                        {r.dayShift !== 0 && (
                          <Badge variant="outline" className="ml-2">
                            {r.dayShift > 0 ? `+${r.dayShift}` : r.dayShift} day
                          </Badge>
                        )}
                      </td>
                      <td className="text-muted-foreground py-2 pr-3 font-mono text-xs">
                        {r.offset}{" "}
                        {isClient &&
                        r.abbreviation &&
                        !/^(GMT|UTC)([+-]|$)/.test(r.abbreviation)
                          ? `· ${r.abbreviation}`
                          : ""}
                      </td>
                      <td className="py-2 text-right">
                        {i > 0 && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              setTargets(targets.filter((z) => z !== r.zone))
                            }
                            aria-label={`Remove ${r.zone}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-2">
              <Input
                aria-label="Add time zone"
                list="tz-list"
                value={adding}
                onChange={(e) => setAdding(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addZone()}
                placeholder="Add a zone, e.g. Europe/Berlin"
                className="max-w-xs font-mono [&::-webkit-calendar-picker-indicator]:hidden!"
              />
              <Button
                variant="outline"
                onClick={addZone}
                disabled={!zones.includes(adding.trim())}
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        {grid.length > 0 && (
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Meeting planner · {d} in {zoneLabel(src)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="-m-1 overflow-x-auto p-1">
                <div className="min-w-[640px] space-y-1">
                  <div className="grid grid-cols-[120px_repeat(24,minmax(0,1fr))] gap-0.5">
                    <span />
                    {overlap.map((ok, h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() =>
                          setTime(`${String(h).padStart(2, "0")}:00`)
                        }
                        className={`h-2 rounded-sm ${ok ? "bg-primary" : "bg-transparent"}`}
                        aria-label={`Set time to ${h}:00${ok ? ", everyone in working hours" : ""}`}
                      />
                    ))}
                  </div>
                  {grid.map((row, i) => (
                    <div
                      key={allZones[i]}
                      className="grid grid-cols-[120px_repeat(24,minmax(0,1fr))] items-center gap-0.5"
                    >
                      <span className="truncate pr-2 text-xs">
                        {zoneLabel(allZones[i])}
                      </span>
                      {row.map((h, col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() =>
                            setTime(`${String(col).padStart(2, "0")}:00`)
                          }
                          className={`h-7 rounded-sm font-mono text-[10px] ${hourTone(h)} ${sourceWall && col === sourceWall.hour ? "ring-foreground ring-2" : ""}`}
                          title={`${zoneLabel(allZones[i])} ${h}:00`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-muted-foreground flex flex-wrap gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-emerald-500/70" />
                  9:00–17:00
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-amber-400/60" />
                  early or evening
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="bg-primary h-2 w-3 rounded-sm" />
                  everyone working
                </span>
                <span>Click a column to pick that hour.</span>
              </div>
            </CardContent>
          </Card>
        )}

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

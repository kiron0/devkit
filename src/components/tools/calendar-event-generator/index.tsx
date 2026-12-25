"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildIcs,
  googleCalendarUrl,
  outlookCalendarUrl,
  resolveEvent,
  type CalendarEvent,
  type Repeat,
} from "@/lib/tools/ics"
import {
  FALLBACK_ZONES,
  listTimeZones,
  toDateKey,
} from "@/lib/tools/time-tools"
import { useClientValue } from "@/hooks/use-client-value"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Combobox } from "@/components/ui/combobox"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { TimePicker } from "@/components/ui/time-picker"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { ExternalLink } from "@/components/icons"
import {
  CodeOutputCard,
  errorMessage,
  ErrorNote,
  SelectField,
} from "@/components/tools/shared/tool-panels"

const REPEATS: Array<{ id: Repeat; label: string }> = [
  { id: "none", label: "Does not repeat" },
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
]

const UNITS: Record<Repeat, string> = {
  none: "",
  daily: "days",
  weekly: "weeks",
  monthly: "months",
  yearly: "years",
}

const REMINDERS = [
  { id: "none", label: "No reminder" },
  { id: "0", label: "At the start" },
  { id: "10", label: "10 minutes before" },
  { id: "30", label: "30 minutes before" },
  { id: "60", label: "1 hour before" },
  { id: "1440", label: "1 day before" },
]

const DEFAULTS = {
  title: "Product demo",
  startTime: "10:00",
  endTime: "11:00",
  allDay: false,
  location: "",
  description: "",
  url: "",
  repeat: "none" as Repeat,
  interval: 1,
  count: 10,
  reminderMinutes: 10 as number | null,
}

let cachedZones: string[] | null = null
const getZones = () => (cachedZones ??= listTimeZones())
const getHome = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
let cachedTomorrow: string | null = null
const getTomorrow = () =>
  (cachedTomorrow ??= toDateKey(new Date(Date.now() + 86400000)))

export function CalendarEventGenerator() {
  const zones = useClientValue(getZones, FALLBACK_ZONES)
  const home = useClientValue(getHome, "UTC")
  const tomorrow = useClientValue(getTomorrow, "2026-01-01")
  const [form, setForm] = useState<typeof DEFAULTS>(DEFAULTS)
  const [pickedDate, setPickedDate] = useState("")
  const [pickedEnd, setPickedEnd] = useState("")
  const [pickedZone, setPickedZone] = useState("")
  const [uid] = useState(() => globalThis.crypto.randomUUID())

  const date = pickedDate || tomorrow
  const endDate = pickedEnd && pickedEnd >= date ? pickedEnd : date
  const timeZone = pickedZone || home
  const event: CalendarEvent = useMemo(
    () => ({ ...form, date, endDate, timeZone }),
    [form, date, endDate, timeZone]
  )

  const { links, error } = useMemo(() => {
    try {
      resolveEvent(event)
      return {
        links: {
          google: googleCalendarUrl(event),
          outlook: outlookCalendarUrl(event),
        },
        error: "",
      }
    } catch (err) {
      return { links: null, error: errorMessage(err, "Check the event") }
    }
  }, [event])

  const isClient = useClientValue(() => true, false)
  const ics = links && isClient ? buildIcs([event], { uid: () => uid }) : ""

  const set = <K extends keyof typeof DEFAULTS>(
    key: K,
    value: (typeof DEFAULTS)[K]
  ) => setForm((current) => ({ ...current, [key]: value }))

  return (
    <ToolLayout
      title="Calendar Event Generator"
      description="Create an .ics file that opens in Google Calendar, Outlook and Apple Calendar, plus add-to-calendar links for emails and web pages"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Event</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-1.5">
                <Label htmlFor="ics-title">Title</Label>
                <Input
                  id="ics-title"
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="ics-all-day"
                  checked={form.allDay}
                  onCheckedChange={(value) => set("allDay", value)}
                />
                <Label htmlFor="ics-all-day">All day</Label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ics-date">Starts</Label>
                  <DatePicker
                    id="ics-date"
                    value={date}
                    onChange={setPickedDate}
                  />
                </div>
                {!form.allDay && (
                  <div className="space-y-1.5">
                    <Label htmlFor="ics-start">Start time</Label>
                    <TimePicker
                      id="ics-start"
                      value={form.startTime}
                      onChange={(value) => set("startTime", value)}
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="ics-end-date">Ends</Label>
                  <DatePicker
                    id="ics-end-date"
                    value={endDate}
                    onChange={setPickedEnd}
                  />
                </div>
                {!form.allDay && (
                  <div className="space-y-1.5">
                    <Label htmlFor="ics-end">End time</Label>
                    <TimePicker
                      id="ics-end"
                      value={form.endTime}
                      onChange={(value) => set("endTime", value)}
                    />
                  </div>
                )}
              </div>
              {!form.allDay && (
                <div className="space-y-1.5">
                  <Label htmlFor="ics-zone">Time zone</Label>
                  <Combobox
                    id="ics-zone"
                    value={timeZone}
                    onChange={setPickedZone}
                    options={[...new Set([timeZone, ...zones])].map((zone) => ({
                      value: zone,
                    }))}
                    searchPlaceholder="Search time zones"
                  />
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SelectField
                  id="ics-repeat"
                  label="Repeats"
                  value={form.repeat}
                  options={REPEATS}
                  onChange={(value) => set("repeat", value)}
                />
                <SelectField
                  id="ics-reminder"
                  label="Reminder"
                  value={
                    form.reminderMinutes === null
                      ? "none"
                      : String(form.reminderMinutes)
                  }
                  options={REMINDERS}
                  onChange={(value) =>
                    set(
                      "reminderMinutes",
                      value === "none" ? null : Number(value)
                    )
                  }
                />
                {form.repeat !== "none" && (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="ics-interval">
                        Every how many {UNITS[form.repeat]}
                      </Label>
                      <Input
                        id="ics-interval"
                        type="number"
                        min={1}
                        max={99}
                        value={form.interval}
                        onChange={(e) =>
                          set(
                            "interval",
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ics-count">
                        Number of events (0 = no end)
                      </Label>
                      <Input
                        id="ics-count"
                        type="number"
                        min={0}
                        max={999}
                        value={form.count}
                        onChange={(e) =>
                          set("count", Math.max(0, Number(e.target.value) || 0))
                        }
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ics-location">Location</Label>
                  <Input
                    id="ics-location"
                    value={form.location}
                    onChange={(e) => set("location", e.target.value)}
                    placeholder="Room 4, or a meeting link"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ics-url">Link</Label>
                  <Input
                    id="ics-url"
                    type="url"
                    value={form.url}
                    onChange={(e) => set("url", e.target.value)}
                    placeholder="https://"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ics-description">Description</Label>
                <Textarea
                  id="ics-description"
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  className="min-h-[90px]"
                />
              </div>
              {error && <ErrorNote>{error}</ErrorNote>}
            </CardContent>
          </Card>

          <div className="min-w-0 space-y-6">
            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Add-to-calendar links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {(
                  [
                    ["Google Calendar", links?.google],
                    ["Outlook.com", links?.outlook],
                  ] as const
                ).map(([name, href]) => (
                  <div key={name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{name}</span>
                      <div className="flex gap-1.5">
                        {href && (
                          <Button asChild size="sm" variant="outline">
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-4 w-4" />
                              Open
                            </a>
                          </Button>
                        )}
                        <CopyButton
                          text={href ?? ""}
                          title={`Copy ${name} link`}
                        />
                      </div>
                    </div>
                    <p className="text-muted-foreground truncate font-mono text-xs">
                      {href}
                    </p>
                  </div>
                ))}
                {form.repeat !== "none" && (
                  <p className="text-muted-foreground text-xs">
                    Outlook links cannot carry a repeat rule. Use the .ics file
                    for that.
                  </p>
                )}
              </CardContent>
            </Card>

            <CodeOutputCard
              title="event.ics"
              code={ics}
              filename="event.ics"
              mime="text/calendar"
              empty="Complete the event to see the file"
              minHeightClass="min-h-[260px]"
            />
          </div>
        </div>

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "EXPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}

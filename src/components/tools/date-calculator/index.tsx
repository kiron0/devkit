"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  addBusinessDaysCustom,
  dateFacts,
  diffDates,
  parseLocalDate,
  shiftDate,
  toDateKey,
  type BusinessOptions,
  type DurationInput,
} from "@/lib/tools/time-tools"
import { useClientValue } from "@/hooks/use-client-value"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { ErrorNote } from "@/components/tools/shared/tool-panels"

let cachedToday: string | null = null
const getToday = () => (cachedToday ??= toDateKey(new Date()))

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const nf = (n: number) => n.toLocaleString("en-US")

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border p-3">
      <div className="font-mono text-xl font-semibold tabular-nums">
        {value}
      </div>
      <div className="text-muted-foreground text-xs">{label}</div>
    </div>
  )
}

function plural(n: number, word: string) {
  return `${nf(n)} ${word}${Math.abs(n) === 1 ? "" : "s"}`
}

export function DateCalculator() {
  const today = useClientValue(getToday, "2026-01-01")
  const [start, setStart] = useState<string | null>(null)
  const [end, setEnd] = useState("2027-01-01")
  const [inclusive, setInclusive] = useState(false)
  const [weekend, setWeekend] = useState<number[]>([0, 6])
  const [holidays, setHolidays] = useState("2026-12-25\n2027-01-01")
  const [duration, setDuration] = useState<DurationInput>({
    years: 0,
    months: 1,
    weeks: 0,
    days: 10,
    hours: 0,
    minutes: 0,
  })
  const [sign, setSign] = useState<1 | -1>(1)
  const [businessDays, setBusinessDays] = useState(10)
  const [birth, setBirth] = useState("1995-06-15")

  const startKey = start ?? today
  const opts: BusinessOptions = useMemo(
    () => ({
      weekend,
      holidays: holidays
        .split(/[\s,]+/)
        .filter((h) => /^\d{4}-\d{2}-\d{2}$/.test(h)),
    }),
    [weekend, holidays]
  )
  const startDate = parseLocalDate(startKey)
  const endDate = parseLocalDate(end)

  const diff = useMemo(
    () =>
      startDate && endDate
        ? diffDates(startDate, endDate, opts, inclusive)
        : null,
    [startDate, endDate, opts, inclusive]
  )
  const shifted = useMemo(
    () => (startDate ? shiftDate(startDate, duration, sign) : null),
    [startDate, duration, sign]
  )
  const businessResult = useMemo(() => {
    if (!startDate) return { date: null, error: "" }
    try {
      return {
        date: addBusinessDaysCustom(startDate, businessDays, opts),
        error: "",
      }
    } catch (err) {
      return {
        date: null,
        error: err instanceof Error ? err.message : "Invalid settings",
      }
    }
  }, [startDate, businessDays, opts])
  const facts = startDate ? dateFacts(startDate) : null
  const age = useMemo(() => {
    const b = parseLocalDate(birth)
    const ref = parseLocalDate(today)
    return b && ref && b <= ref ? diffDates(b, ref, opts) : null
  }, [birth, today, opts])

  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])
  const durationFields: Array<keyof DurationInput> = [
    "years",
    "months",
    "weeks",
    "days",
    "hours",
    "minutes",
  ]

  return (
    <ToolLayout
      title="Date Calculator"
      description="Count the days, weeks, and business days between dates, add or subtract durations, skip weekends and holidays, and look up ISO week numbers, day of year, and age"
    >
      <div className="space-y-6">
        <Card>
          <CardContent className="grid grid-cols-1 gap-4 pt-6 lg:grid-cols-[auto_1fr]">
            <div className="space-y-1.5">
              <Label htmlFor="dc-start">Start date</Label>
              <Input
                id="dc-start"
                type="date"
                value={startKey}
                onChange={(e) => setStart(e.target.value)}
                className="w-48"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Weekend days</Label>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((w, i) => (
                    <label
                      key={w}
                      className="flex items-center gap-1.5 text-sm"
                    >
                      <Checkbox
                        checked={weekend.includes(i)}
                        onCheckedChange={(v) =>
                          setWeekend((ws) =>
                            v ? [...ws, i] : ws.filter((x) => x !== i)
                          )
                        }
                      />
                      {w}
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dc-hol">Holidays (YYYY-MM-DD)</Label>
                <Textarea
                  id="dc-hol"
                  value={holidays}
                  onChange={(e) => setHolidays(e.target.value)}
                  className="min-h-[60px] font-mono text-xs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="diff">
          <TabsList className="flex-wrap">
            <TabsTrigger value="diff">Between dates</TabsTrigger>
            <TabsTrigger value="add">Add / subtract</TabsTrigger>
            <TabsTrigger value="business">Business days</TabsTrigger>
            <TabsTrigger value="info">Date info</TabsTrigger>
            <TabsTrigger value="age">Age</TabsTrigger>
          </TabsList>

          <TabsContent value="diff" className="mt-4">
            <Card>
              <CardContent className="space-y-4 pt-6">
                <div className="flex flex-wrap items-end gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="dc-end">End date</Label>
                    <Input
                      id="dc-end"
                      type="date"
                      value={end}
                      onChange={(e) => setEnd(e.target.value)}
                      className="w-48"
                    />
                  </div>
                  <div className="flex items-center gap-2 pb-2">
                    <Switch
                      id="dc-incl"
                      checked={inclusive}
                      onCheckedChange={setInclusive}
                    />
                    <Label htmlFor="dc-incl">Include end date</Label>
                  </div>
                </div>
                {!diff ? (
                  <ErrorNote>Enter two valid dates</ErrorNote>
                ) : (
                  <>
                    <p className="text-lg">
                      {diff.negative && (
                        <span className="text-muted-foreground">
                          End is before start ·{" "}
                        </span>
                      )}
                      {[
                        diff.years && plural(diff.years, "year"),
                        diff.months && plural(diff.months, "month"),
                        plural(diff.days, "day"),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                      <Stat label="Total days" value={nf(diff.totalDays)} />
                      <Stat
                        label="Weeks + days"
                        value={`${nf(diff.totalWeeks)}w ${diff.remainderDays}d`}
                      />
                      <Stat
                        label="Business days"
                        value={nf(diff.businessDays)}
                      />
                      <Stat
                        label="Weekend & holidays"
                        value={nf(diff.totalDays - diff.businessDays)}
                      />
                      <Stat label="Hours" value={nf(diff.totalHours)} />
                      <Stat label="Minutes" value={nf(diff.totalMinutes)} />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="add" className="mt-4">
            <Card>
              <CardContent className="space-y-4 pt-6">
                <Tabs
                  value={String(sign)}
                  onValueChange={(v) => setSign(Number(v) as 1 | -1)}
                >
                  <TabsList>
                    <TabsTrigger value="1">Add</TabsTrigger>
                    <TabsTrigger value="-1">Subtract</TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {durationFields.map((f) => (
                    <div key={f} className="space-y-1.5">
                      <Label htmlFor={`dc-${f}`} className="capitalize">
                        {f}
                      </Label>
                      <Input
                        id={`dc-${f}`}
                        type="number"
                        min={0}
                        value={duration[f]}
                        onChange={(e) =>
                          setDuration({
                            ...duration,
                            [f]: Math.max(
                              0,
                              Math.floor(Number(e.target.value) || 0)
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
                {shifted && (
                  <div className="flex items-center justify-between gap-3 rounded-md border p-4">
                    <div>
                      <div className="font-mono text-2xl">
                        {toDateKey(shifted)}
                      </div>
                      <div className="text-muted-foreground text-sm">
                        {dateFacts(shifted).weekday}
                        {duration.hours || duration.minutes
                          ? ` · ${shifted.toTimeString().slice(0, 5)}`
                          : ""}
                      </div>
                    </div>
                    <CopyButton text={toDateKey(shifted)} />
                  </div>
                )}
                <p className="text-muted-foreground text-xs">
                  Months are added first, so Jan 31 + 1 month is the last day of
                  February.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="business" className="mt-4">
            <Card>
              <CardContent className="space-y-4 pt-6">
                <div className="space-y-1.5">
                  <Label htmlFor="dc-bd">
                    Business days to add (negative to go back)
                  </Label>
                  <Input
                    id="dc-bd"
                    type="number"
                    value={businessDays}
                    onChange={(e) =>
                      setBusinessDays(Math.trunc(Number(e.target.value) || 0))
                    }
                    className="w-40"
                  />
                </div>
                {businessResult.error ? (
                  <ErrorNote>{businessResult.error}</ErrorNote>
                ) : (
                  businessResult.date && (
                    <div className="flex items-center justify-between gap-3 rounded-md border p-4">
                      <div>
                        <div className="font-mono text-2xl">
                          {toDateKey(businessResult.date)}
                        </div>
                        <div className="text-muted-foreground text-sm">
                          {dateFacts(businessResult.date).weekday}
                        </div>
                      </div>
                      <CopyButton text={toDateKey(businessResult.date)} />
                    </div>
                  )
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="info" className="mt-4">
            {facts && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="Weekday" value={facts.weekday} />
                <Stat
                  label="ISO week"
                  value={`W${String(facts.isoWeek).padStart(2, "0")} ${facts.isoWeekYear}`}
                />
                <Stat
                  label="Day of year"
                  value={`${facts.dayOfYear} / ${facts.daysInYear}`}
                />
                <Stat label="Quarter" value={`Q${facts.quarter}`} />
                <Stat label="Days in month" value={String(facts.daysInMonth)} />
                <Stat label="Leap year" value={facts.leapYear ? "Yes" : "No"} />
                <Stat
                  label="Unix (local midnight)"
                  value={String(facts.unixSeconds)}
                />
                <Stat label="ISO 8601" value={`${startKey}`} />
              </div>
            )}
          </TabsContent>

          <TabsContent value="age" className="mt-4">
            <Card>
              <CardContent className="space-y-4 pt-6">
                <div className="space-y-1.5">
                  <Label htmlFor="dc-birth">Date of birth</Label>
                  <Input
                    id="dc-birth"
                    type="date"
                    value={birth}
                    onChange={(e) => setBirth(e.target.value)}
                    className="w-48"
                  />
                </div>
                {age ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Stat
                      label="Age"
                      value={`${age.years}y ${age.months}m ${age.days}d`}
                    />
                    <Stat label="Total days" value={nf(age.totalDays)} />
                    <Stat label="Total weeks" value={nf(age.totalWeeks)} />
                    <Stat
                      label="Total months"
                      value={nf(age.years * 12 + age.months)}
                    />
                  </div>
                ) : (
                  <ErrorNote>
                    Enter a date of birth on or before today
                  </ErrorNote>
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

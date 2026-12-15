"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Clock } from "@/components/icons"

const pad = (n: number) => String(n).padStart(2, "0")

function parseTime(value: string): { h: number; m: number } | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(value)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  return h < 24 && min < 60 ? { h, m: min } : null
}

function Column({
  label,
  values,
  active,
  onPick,
}: {
  label: string
  values: number[]
  active: number | null
  onPick: (v: number) => void
}) {
  const listRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>("[data-active=true]")
    if (list && el) {
      list.scrollTop =
        el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2
    }
  }, [])

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      className="relative flex max-h-56 w-14 [scrollbar-width:thin] flex-col gap-0.5 overflow-y-auto p-1"
    >
      {values.map((v) => (
        <button
          key={v}
          type="button"
          role="option"
          aria-selected={v === active}
          data-active={v === active}
          onClick={() => onPick(v)}
          className={cn(
            "focus-visible:ring-ring/50 h-8 shrink-0 rounded-md font-mono text-sm tabular-nums outline-none focus-visible:ring-[3px]",
            v === active
              ? "bg-primary text-primary-foreground"
              : "hover:bg-accent hover:text-accent-foreground"
          )}
        >
          {pad(v)}
        </button>
      ))}
    </div>
  )
}

interface TimePickerProps {
  id?: string
  value: string
  onChange: (value: string) => void
  minuteStep?: number
  className?: string
  disabled?: boolean
  "aria-label"?: string
}

export function TimePicker({
  id,
  value,
  onChange,
  minuteStep = 1,
  className,
  disabled,
  "aria-label": ariaLabel,
}: TimePickerProps) {
  const [open, setOpen] = React.useState(false)
  const parsed = parseTime(value)
  const hours = Array.from({ length: 24 }, (_, i) => i)
  const step = Math.max(1, Math.min(30, minuteStep))
  const minutes = Array.from(
    { length: Math.ceil(60 / step) },
    (_, i) => i * step
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn(
            "w-full min-w-0 justify-start font-mono font-normal tabular-nums",
            !parsed && "text-muted-foreground",
            className
          )}
        >
          <Clock className="h-4 w-4 shrink-0" />
          {parsed ? `${pad(parsed.h)}:${pad(parsed.m)}` : "--:--"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="flex w-auto gap-1 p-1" align="start">
        <Column
          label="Hour"
          values={hours}
          active={parsed?.h ?? null}
          onPick={(h) => onChange(`${pad(h)}:${pad(parsed?.m ?? 0)}`)}
        />
        <div className="bg-border w-px" />
        <Column
          label="Minute"
          values={minutes}
          active={parsed?.m ?? null}
          onPick={(m) => {
            onChange(`${pad(parsed?.h ?? 0)}:${pad(m)}`)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

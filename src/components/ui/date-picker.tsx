"use client"

import * as React from "react"
import { format } from "date-fns"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar as CalendarIcon, X } from "@/components/icons"

function parseKey(value: string): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return undefined
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? undefined : d
}

function toKey(d: Date): string {
  return format(d, "yyyy-MM-dd")
}

interface DatePickerProps {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  clearable?: boolean
  fromYear?: number
  toYear?: number
  disabled?: boolean
  "aria-label"?: string
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  className,
  clearable = false,
  fromYear = 1900,
  toYear = 2100,
  disabled,
  "aria-label": ariaLabel,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const selected = parseKey(value)

  return (
    <div className={cn("relative flex w-full min-w-0", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel}
            data-empty={!selected}
            className={cn(
              "data-[empty=true]:text-muted-foreground w-full min-w-0 justify-start font-normal",
              clearable && selected && "pr-9"
            )}
          >
            <CalendarIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {selected ? format(selected, "EEE, MMM d, yyyy") : placeholder}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            defaultMonth={selected}
            captionLayout="dropdown"
            startMonth={new Date(fromYear, 0)}
            endMonth={new Date(toYear, 11)}
            onSelect={(d) => {
              if (d) onChange(toKey(d))
              setOpen(false)
            }}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      {clearable && selected && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear date"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 outline-none focus-visible:ring-[3px]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

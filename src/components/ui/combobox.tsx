"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Check, ChevronDown, Search } from "@/components/icons"

export interface ComboboxOption {
  value: string
  label?: string
  hint?: string
}

interface ComboboxProps {
  id?: string
  value: string
  onChange: (value: string) => void
  options: ComboboxOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  className?: string
  disabled?: boolean
  "aria-label"?: string
}

export function Combobox({
  id,
  value,
  onChange,
  options,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No matches",
  className,
  disabled,
  "aria-label": ariaLabel,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const listRef = React.useRef<HTMLDivElement>(null)
  const listId = React.useId()

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (o) =>
        o.value.toLowerCase().includes(q) ||
        o.label?.toLowerCase().includes(q) ||
        o.hint?.toLowerCase().includes(q)
    )
  }, [options, query])

  const current = options.find((o) => o.value === value)

  const pick = (v: string) => {
    onChange(v)
    setOpen(false)
    setQuery("")
  }

  const scrollTo = (index: number) => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>(`[data-index="${index}"]`)
    if (!list || !el) return
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop
    else if (
      el.offsetTop + el.offsetHeight >
      list.scrollTop + list.clientHeight
    )
      list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      const next = Math.min(filtered.length - 1, active + 1)
      setActive(next)
      scrollTo(next)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      const next = Math.max(0, active - 1)
      setActive(next)
      scrollTo(next)
    } else if (e.key === "Enter") {
      e.preventDefault()
      const o = filtered[active]
      if (o) pick(o.value)
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) {
          setQuery("")
          setActive(
            Math.max(
              0,
              options.findIndex((x) => x.value === value)
            )
          )
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel}
          disabled={disabled}
          className={cn(
            "w-full min-w-0 justify-between font-normal",
            !current && "text-muted-foreground",
            className
          )}
        >
          <span className="truncate">
            {current ? (current.label ?? current.value) : placeholder}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-(--radix-popover-trigger-width) min-w-64 p-0"
        align="start"
      >
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="text-muted-foreground h-4 w-4 shrink-0" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder={searchPlaceholder}
            aria-controls={listId}
            aria-activedescendant={
              filtered[active] ? `${listId}-${active}` : undefined
            }
            className="placeholder:text-muted-foreground h-10 w-full bg-transparent text-sm outline-none"
            autoFocus
          />
        </div>
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          className="relative max-h-64 overflow-y-auto p-1"
        >
          {filtered.length === 0 ? (
            <p className="text-muted-foreground px-2 py-6 text-center text-sm">
              {emptyText}
            </p>
          ) : (
            filtered.map((o, i) => (
              <div
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={o.value === value}
                data-index={i}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(o.value)}
                className={cn(
                  "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm",
                  i === active && "bg-accent text-accent-foreground"
                )}
              >
                <Check
                  className={cn(
                    "h-4 w-4 shrink-0",
                    o.value === value ? "opacity-100" : "opacity-0"
                  )}
                />
                <span className="min-w-0 flex-1 truncate">
                  {o.label ?? o.value}
                </span>
                {o.hint && (
                  <span className="text-muted-foreground shrink-0 font-mono text-xs">
                    {o.hint}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

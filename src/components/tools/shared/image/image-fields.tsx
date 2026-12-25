"use client"

import { useState, type ReactNode } from "react"

import { FORMATS, OUTPUT_FORMATS, type OutputFormat } from "@/lib/image/formats"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ColorPicker } from "@/components/ui/color-picker"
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

export function Panel({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "border-border bg-card space-y-5 rounded-[12px] border p-4 sm:p-5",
        className
      )}
    >
      {children}
    </div>
  )
}

interface ChoiceProps<T extends string> {
  label: string
  value: T
  options: Array<{ id: T; label: string; hint?: string }>
  onChange: (value: T) => void
}

export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceProps<T>) {
  const hint = options.find(({ id }) => id === value)?.hint
  return (
    <div role="group" aria-label={label} className="min-w-0 space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <Button
            key={option.id}
            type="button"
            size="sm"
            variant={option.id === value ? "default" : "outline"}
            aria-pressed={option.id === value}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      {hint && (
        <p className="text-muted-foreground text-[0.8125rem] leading-relaxed">
          {hint}
        </p>
      )}
    </div>
  )
}

interface AmountProps {
  id: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange?: (value: number) => void
  onCommit?: (value: number) => void
}

export function Amount({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
  onCommit,
}: AmountProps) {
  const [moving, setMoving] = useState<number | null>(null)
  const shown = moving ?? value
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span id={id} className="font-medium">
          {label}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {shown}
          {unit}
        </span>
      </div>
      <Slider
        aria-labelledby={id}
        min={min}
        max={max}
        step={step}
        value={[shown]}
        onValueChange={([next]) => {
          if (onCommit) setMoving(next)
          onChange?.(next)
        }}
        onValueCommit={([next]) => {
          setMoving(null)
          onCommit?.(next)
        }}
      />
    </div>
  )
}

interface NumberFieldProps {
  id: string
  label: string
  value: number | undefined
  placeholder?: string
  min?: number
  max?: number
  unit?: string
  onChange: (value: number | undefined) => void
}

export function NumberField({
  id,
  label,
  value,
  placeholder,
  min = 1,
  max,
  unit,
  onChange,
}: NumberFieldProps) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          placeholder={placeholder}
          value={value ?? ""}
          className={unit ? "pr-10" : undefined}
          onChange={({ target }) => {
            const next = Number(target.value)
            onChange(target.value === "" || !(next > 0) ? undefined : next)
          }}
        />
        {unit && (
          <span className="text-subtle-foreground pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-xs">
            {unit}
          </span>
        )}
      </div>
    </div>
  )
}

export function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <ColorPicker
        id={id}
        aria-label={label}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}

export function FormatField<T extends OutputFormat | "same">({
  id,
  label,
  value,
  first,
  onChange,
}: {
  id: string
  label: string
  value: T
  first?: { id: T; label: string; hint: string }
  onChange: (value: T) => void
}) {
  const options = [
    ...(first ? [first] : []),
    ...OUTPUT_FORMATS.map((format) => ({
      id: format as T,
      label: FORMATS[format].label,
      hint: FORMATS[format].hint,
    })),
  ]
  const current = options.find((option) => option.id === value)
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue>{current?.label}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              <span className="flex flex-col items-start">
                <span>{option.label}</span>
                <span className="text-muted-foreground text-xs">
                  {option.hint}
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-muted-foreground text-[0.8125rem]">{current?.hint}</p>
    </div>
  )
}

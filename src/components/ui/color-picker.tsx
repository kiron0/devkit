"use client"

import * as React from "react"
import { colorUtils } from "@/utils/colors"

import { parseHexFlexible } from "@/lib/tools/color-lab"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"

const QUICK_SWATCHES = [
  "#0f172a",
  "#1e293b",
  "#334155",
  "#f8fafc",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#10b981",
  "#06b6d4",
  "#2563eb",
  "#6366f1",
  "#ec4899",
]

interface ColorPickerProps {
  id?: string
  value: string
  onChange: (value: string) => void
  className?: string
  showHexLabel?: boolean
  "aria-label"?: string
}

export function ColorPicker({
  id,
  value,
  onChange,
  className,
  showHexLabel = true,
  "aria-label": ariaLabel,
}: ColorPickerProps) {
  const safeHex = parseHexFlexible(value)?.hex6 ?? "#2563eb"
  const [hexDraft, setHexDraft] = React.useState<string | null>(null)

  const rgb = colorUtils.hexToRgb(safeHex) ?? { r: 37, g: 99, b: 235 }
  const hsl = colorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b)

  const emitHsl = (nextH: number, nextS: number, nextL: number) => {
    const nextRgb = colorUtils.hslToRgb(nextH, nextS, nextL)
    const nextHex = colorUtils.rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b)
    setHexDraft(null)
    onChange(nextHex)
  }

  return (
    <Popover onOpenChange={(open) => !open && setHexDraft(null)}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-label={ariaLabel ?? `Pick color (${safeHex})`}
          className={cn(
            "h-9 justify-start gap-2 px-2.5 font-mono text-xs",
            className
          )}
        >
          <span
            className="border-border h-5 w-5 shrink-0 rounded border"
            style={{ backgroundColor: safeHex }}
          />
          {showHexLabel && <span className="uppercase">{safeHex}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 space-y-3" align="start">
        <div className="flex items-center gap-2">
          <span
            className="border-border h-9 w-9 shrink-0 rounded-md border"
            style={{ backgroundColor: safeHex }}
          />
          <Input
            aria-label="Popover HEX input"
            value={hexDraft ?? safeHex}
            onChange={(e) => {
              const raw = e.target.value
              setHexDraft(raw)
              const parsed = parseHexFlexible(raw)
              if (parsed) {
                onChange(parsed.hex6)
              }
            }}
            onBlur={() => setHexDraft(null)}
            className="h-9 font-mono text-xs"
            placeholder="#2563eb"
          />
        </div>

        <div className="space-y-2.5">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <Label>Hue</Label>
              <span className="text-muted-foreground font-mono">{hsl.h}°</span>
            </div>
            <Slider
              aria-label="Hue"
              min={0}
              max={360}
              step={1}
              value={[hsl.h]}
              onValueChange={([h]) => emitHsl(h, hsl.s, hsl.l)}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <Label>Saturation</Label>
              <span className="text-muted-foreground font-mono">{hsl.s}%</span>
            </div>
            <Slider
              aria-label="Saturation"
              min={0}
              max={100}
              step={1}
              value={[hsl.s]}
              onValueChange={([s]) => emitHsl(hsl.h, s, hsl.l)}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <Label>Lightness</Label>
              <span className="text-muted-foreground font-mono">{hsl.l}%</span>
            </div>
            <Slider
              aria-label="Lightness"
              min={0}
              max={100}
              step={1}
              value={[hsl.l]}
              onValueChange={([l]) => emitHsl(hsl.h, hsl.s, l)}
            />
          </div>
        </div>

        <div className="grid grid-cols-6 gap-1.5 pt-1">
          {QUICK_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Select color ${swatch}`}
              onClick={() => onChange(swatch)}
              style={{ backgroundColor: swatch }}
              className={cn(
                "border-border h-6 w-full rounded border transition-transform hover:scale-105",
                safeHex === swatch && "ring-primary ring-2 ring-offset-1"
              )}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

"use client"

import { PRESET_GROUPS, SIZE_PRESETS } from "@/lib/image/presets"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { Choice, ColorField } from "./image-fields"

export type FrameFit = "fill" | "pad" | "exact"

export function PresetField({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (id: string) => void
}) {
  const current = SIZE_PRESETS.find((preset) => preset.id === value)
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>Made for</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue>
            {current &&
              `${current.group}: ${current.label}, ${current.width} × ${current.height}`}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {PRESET_GROUPS.map((group) => (
            <SelectGroup key={group}>
              <SelectLabel>{group}</SelectLabel>
              {SIZE_PRESETS.filter((preset) => preset.group === group).map(
                (preset) => (
                  <SelectItem key={preset.id} value={preset.id}>
                    {preset.label}
                    <span className="text-muted-foreground text-xs">
                      {preset.width} × {preset.height}
                    </span>
                  </SelectItem>
                )
              )}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function FrameFields({
  fit,
  pad,
  onFit,
  onPad,
}: {
  fit: FrameFit
  pad: string
  onFit: (fit: FrameFit) => void
  onPad: (pad: string) => void
}) {
  const kind = pad === "blur" || pad === "transparent" ? pad : "color"
  return (
    <>
      <Choice<FrameFit>
        label="If the shape is different"
        value={fit}
        onChange={onFit}
        options={[
          {
            id: "fill",
            label: "Crop",
            hint: "Fills the frame and cuts off the edges.",
          },
          {
            id: "pad",
            label: "Add background",
            hint: "Shows the whole picture with space around it.",
          },
          {
            id: "exact",
            label: "Stretch",
            hint: "Fills the frame and changes the proportions.",
          },
        ]}
      />
      {fit === "pad" && (
        <div className="flex flex-wrap items-end gap-4">
          <Choice
            label="Background"
            value={kind}
            onChange={(next) => onPad(next === "color" ? "#ffffff" : next)}
            options={[
              { id: "color", label: "Color" },
              { id: "blur", label: "Blurred photo" },
              { id: "transparent", label: "Clear" },
            ]}
          />
          {kind === "color" && (
            <ColorField
              id="pad-color"
              label="Color"
              value={pad}
              onChange={onPad}
            />
          )}
        </div>
      )}
    </>
  )
}

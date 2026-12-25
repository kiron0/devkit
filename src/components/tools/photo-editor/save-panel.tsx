"use client"

import { useState } from "react"

import type { OpenImage } from "@/lib/image/client"
import { FORMATS, inputLabel, type OutputFormat } from "@/lib/image/formats"
import type { ImageResult } from "@/lib/image/protocol"
import type { QualityMode } from "@/lib/image/recipe"
import { formatBytes } from "@/lib/tools/image-tools"
import { Button } from "@/components/ui/button"
import { Download } from "@/components/icons"
import {
  Amount,
  Choice,
  ColorField,
  FormatField,
  NumberField,
} from "@/components/tools/shared/image/image-fields"
import { saveBlob } from "@/components/tools/shared/image/use-image-batch"
import { errorMessage, ErrorNote } from "@/components/tools/shared/panel-basics"

import { toRecipe, type Edits } from "./edits"

const QUALITY: Array<{ id: QualityMode; label: string; hint?: string }> = [
  {
    id: "quality",
    label: "High",
    hint: "A good default for photos. Move the slider for more or less.",
  },
  { id: "lossless", label: "Best", hint: "Keeps every pixel the format can." },
  {
    id: "smart",
    label: "Smaller file",
    hint: "Looks the same and takes less space.",
  },
  {
    id: "size",
    label: "File size",
    hint: "The best quality that fits under your limit.",
  },
]

export function SavePanel({
  image,
  file,
  edits,
}: {
  image: OpenImage
  file: File
  edits: Edits
}) {
  const source = image.details.format
  const needsClear =
    edits.shape !== "rectangle" ||
    (edits.pad === "transparent" && edits.fit === "pad")
  const [picked, setPicked] = useState<OutputFormat | null>(null)
  const [mode, setMode] = useState<QualityMode>("quality")
  const [quality, setQuality] = useState(92)
  const [kilobytes, setKilobytes] = useState<number | undefined>(200)
  const [background, setBackground] = useState("#ffffff")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState<ImageResult | null>(null)

  const natural: OutputFormat =
    source === "heic" || source === "svg" ? "jpeg" : source
  const suggested: OutputFormat =
    needsClear && !FORMATS[natural].alpha ? "png" : natural
  const format = picked ?? suggested

  const save = async () => {
    setSaving(true)
    setError("")
    try {
      const result = await image.save(
        toRecipe(edits),
        {
          format,
          mode,
          quality,
          background,
          maxBytes: (kilobytes ?? 200) * 1024,
        },
        "-edited"
      )
      setSaved(result)
      saveBlob(result.blob, result.name)
    } catch (err) {
      setError(errorMessage(err, "This image could not be saved"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <FormatField<OutputFormat>
        id="edit-format"
        label="Save as"
        value={format}
        onChange={setPicked}
      />
      <Choice
        label="Quality"
        value={mode}
        options={QUALITY}
        onChange={setMode}
      />
      {mode === "quality" && (
        <Amount
          id="edit-quality"
          label="Quality level"
          min={10}
          max={100}
          value={quality}
          onChange={setQuality}
        />
      )}
      {mode === "size" && (
        <NumberField
          id="edit-limit"
          label="Largest file size"
          unit="KB"
          value={kilobytes}
          placeholder="200"
          onChange={setKilobytes}
        />
      )}
      {!FORMATS[format].alpha && (
        <ColorField
          id="edit-background"
          label="Color behind clear areas"
          value={background}
          onChange={setBackground}
        />
      )}
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={saving}
        onClick={() => void save()}
      >
        <Download />
        {saving ? "Saving" : "Save image"}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      {saved && (
        <div
          role="status"
          className="text-muted-foreground space-y-1 text-[0.8125rem]"
        >
          <p className="text-foreground truncate font-medium">{saved.name}</p>
          <p className="tabular-nums">
            {inputLabel(saved.format)}, {saved.width} × {saved.height},{" "}
            {formatBytes(saved.blob.size)}. The original is{" "}
            {formatBytes(file.size)}.
          </p>
          {saved.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      )}
    </div>
  )
}

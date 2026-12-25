"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

import { viewableBlob } from "@/lib/image/client"
import { inputLabel } from "@/lib/image/formats"
import type { ImageResult } from "@/lib/image/protocol"
import { formatBytes } from "@/lib/tools/image-tools"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Move } from "@/components/icons"
import { errorMessage, ErrorNote } from "@/components/tools/shared/panel-basics"

interface CompareSliderProps {
  before: string
  after: string
  width: number
  height: number
  beforeLabel: string
  afterLabel: string
}

export function CompareSlider({
  before,
  after,
  width,
  height,
  beforeLabel,
  afterLabel,
}: CompareSliderProps) {
  const [split, setSplit] = useState(50)
  return (
    <div
      className="image-checker border-border relative mx-auto max-h-[62vh] w-full overflow-hidden rounded-[10px] border select-none"
      style={{
        aspectRatio: `${width} / ${height}`,
        maxWidth: `calc(62vh * ${width / height})`,
      }}
    >
      <Image
        src={after}
        alt={`After, ${afterLabel}`}
        fill
        unoptimized
        className="object-fill"
      />
      <Image
        src={before}
        alt={`Before, ${beforeLabel}`}
        fill
        unoptimized
        className="object-fill"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      />
      <span className="bg-background/85 text-foreground absolute top-3 left-3 rounded-[6px] px-2 py-1 text-xs">
        Before {beforeLabel}
      </span>
      <span className="bg-background/85 text-foreground absolute top-3 right-3 rounded-[6px] px-2 py-1 text-xs">
        After {afterLabel}
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={split}
        aria-label="Move to compare before and after"
        onChange={(event) => setSplit(Number(event.target.value))}
        className="peer absolute inset-0 z-10 size-full cursor-ew-resize opacity-0"
      />
      <span
        aria-hidden="true"
        className="peer-focus-visible:bg-ring pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.25)]"
        style={{ left: `${split}%` }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-white text-neutral-900 shadow-md">
          <Move className="size-4" />
        </span>
      </span>
    </div>
  )
}

interface CompareDialogProps {
  file: File
  result: ImageResult
  onClose: () => void
}

export function CompareDialog({ file, result, onClose }: CompareDialogProps) {
  const [urls, setUrls] = useState<[string, string] | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let created: string[] = []
    let closed = false
    Promise.all([
      viewableBlob(file, file.name),
      viewableBlob(result.blob, result.name),
    ]).then(
      (blobs) => {
        if (closed) return
        created = blobs.map((blob) => URL.createObjectURL(blob))
        setUrls([created[0], created[1]])
      },
      (err) => setError(errorMessage(err, "No preview available"))
    )
    return () => {
      closed = true
      created.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [file, result])

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl gap-4 p-5">
        <DialogHeader>
          <DialogTitle className="truncate pr-8 text-base">
            {file.name}
          </DialogTitle>
          <DialogDescription>
            Drag across the picture to compare
          </DialogDescription>
        </DialogHeader>
        {error && <ErrorNote>{error}</ErrorNote>}
        {urls ? (
          <CompareSlider
            before={urls[0]}
            after={urls[1]}
            width={result.width}
            height={result.height}
            beforeLabel={formatBytes(file.size)}
            afterLabel={`${inputLabel(result.format)}, ${formatBytes(result.blob.size)}`}
          />
        ) : (
          !error && (
            <p className="text-muted-foreground py-16 text-center text-sm">
              Loading both versions
            </p>
          )
        )}
      </DialogContent>
    </Dialog>
  )
}

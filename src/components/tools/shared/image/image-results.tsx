"use client"

import { useState } from "react"
import Image from "next/image"

import { inputLabel } from "@/lib/image/formats"
import { formatBytes } from "@/lib/tools/image-tools"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Download, Eye, ImageIcon, Loader2, Trash2 } from "@/components/icons"

import { CompareDialog } from "./compare-dialog"
import { saveBlob, type BatchItem, type useImageBatch } from "./use-image-batch"

type Batch = ReturnType<typeof useImageBatch>

export function changeLabel(before: number, after: number): string {
  if (after === before) return "Same size"
  const percent = Math.abs(1 - after / before) * 100
  const shown = percent < 1 ? "under 1" : Math.round(percent)
  if (after < before) return `${shown}% smaller`
  return after >= before * 2
    ? `${(after / before).toFixed(1)}× larger`
    : `${shown}% larger`
}

export function Thumb({ url }: { url: string | null }) {
  return (
    <span className="image-checker border-border text-subtle-foreground relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-[8px] border">
      {url ? (
        <Image src={url} alt="" fill unoptimized className="object-cover" />
      ) : (
        <ImageIcon className="size-4" />
      )}
    </span>
  )
}

function ResultRow({
  item,
  busy,
  onRemove,
  onCompare,
}: {
  item: BatchItem
  busy: boolean
  onRemove: () => void
  onCompare: () => void
}) {
  const { file, result, error, thumb } = item
  const smaller = result && result.blob.size < file.size
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:p-4">
      <Thumb url={thumb} />
      <div className="min-w-0 flex-1 basis-40">
        <p className="text-foreground truncate text-sm font-medium">
          {result && !busy ? result.name : file.name}
        </p>
        <p
          className={cn(
            "text-[0.8125rem] leading-relaxed",
            error && !busy ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {busy
            ? "Working"
            : error ||
              (result &&
                (result.format === "svg"
                  ? "SVG"
                  : `${inputLabel(result.format)}, ${result.width} × ${result.height}`))}
        </p>
        {!busy &&
          result?.notes.map((note) => (
            <p key={note} className="text-subtle-foreground text-[0.8125rem]">
              {note}
            </p>
          ))}
      </div>
      {busy ? (
        <Loader2 className="text-brand size-4 animate-spin" />
      ) : (
        result && (
          <div className="flex w-full flex-wrap gap-x-2 pl-16 text-[0.8125rem] tabular-nums sm:block sm:w-auto sm:pl-0 sm:text-right">
            <p
              className={cn(
                "font-medium",
                smaller ? "text-positive" : "text-foreground"
              )}
            >
              {changeLabel(file.size, result.blob.size)}
            </p>
            <p className="text-muted-foreground">
              {formatBytes(file.size)} to {formatBytes(result.blob.size)}
            </p>
          </div>
        )
      )}
      <div className="flex w-full items-center gap-1 pl-16 sm:w-auto sm:pl-0">
        {result && !busy && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Compare ${file.name} with the original`}
              title="Compare"
              onClick={onCompare}
            >
              <Eye />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Download ${result.name}`}
              onClick={() => saveBlob(result.blob, result.name)}
            >
              <Download />
              Download
            </Button>
          </>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Remove ${file.name}`}
          title="Remove"
          onClick={onRemove}
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  )
}

export function ImageResults({
  batch,
  batchKey,
  zipName,
}: {
  batch: Batch
  batchKey: string
  zipName: string
}) {
  const [comparing, setComparing] = useState<number | null>(null)
  const { items, done, pending } = batch
  if (!items.length) return null

  const before = done.reduce((sum, { file }) => sum + file.size, 0)
  const after = done.reduce((sum, { result }) => sum + result!.blob.size, 0)
  const shown = done.find(({ id }) => id === comparing)

  return (
    <section
      aria-label="Results"
      className="border-border bg-card overflow-hidden rounded-[12px] border"
    >
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b p-3 sm:p-4">
        <p role="status" className="text-sm">
          {pending > 0 ? (
            <span className="text-muted-foreground">
              {done.length} of {items.length} done
            </span>
          ) : done.length ? (
            <>
              <span className="text-foreground font-medium">
                {changeLabel(before, after)}
              </span>
              <span className="text-muted-foreground tabular-nums">
                , {formatBytes(before)} to {formatBytes(after)}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">Nothing to download</span>
          )}
        </p>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={batch.clear}>
            Clear
          </Button>
          {items.length > 1 && (
            <Button
              type="button"
              disabled={pending > 0 || !done.length}
              onClick={() => void batch.downloadAll(zipName)}
            >
              <Download />
              Download all
            </Button>
          )}
        </div>
      </div>
      <ul className="divide-border divide-y">
        {items.map((item) => (
          <ResultRow
            key={item.id}
            item={item}
            busy={item.doneKey !== batchKey}
            onRemove={() => batch.remove(item.id)}
            onCompare={() => setComparing(item.id)}
          />
        ))}
      </ul>
      {shown?.result && (
        <CompareDialog
          file={shown.file}
          result={shown.result}
          onClose={() => setComparing(null)}
        />
      )}
    </section>
  )
}

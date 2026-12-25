"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"

import { IMAGE_ACCEPT } from "@/lib/image/formats"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ImageIcon, Link2, Upload } from "@/components/icons"
import { errorMessage, ErrorNote } from "@/components/tools/shared/panel-basics"

interface ImageDropProps {
  onFiles: (files: File[]) => void
  multiple?: boolean
  compact?: boolean
  title?: string
  hint?: string
}

async function loadFromLink(link: string): Promise<File> {
  const url = new URL(link)
  const response = await fetch(url).catch(() => null)
  if (!response) {
    throw new Error(
      "That website does not let other pages load its images. Save the image, then open it here."
    )
  }
  if (!response.ok) {
    throw new Error(`That link answered with error ${response.status}`)
  }
  const blob = await response.blob()
  if (blob.type.startsWith("text/html")) {
    throw new Error("That link opens a web page, not an image")
  }
  const name = decodeURIComponent(url.pathname.split("/").pop() || "image")
  return new File([blob], name, { type: blob.type })
}

export function ImageDrop({
  onFiles,
  multiple = true,
  compact = false,
  title = multiple ? "Drop images here" : "Drop an image here",
  hint = "JPG, PNG, WebP, AVIF, HEIC, GIF, SVG, TIFF, BMP, PSD, ICO, JPEG XL and more",
}: ImageDropProps) {
  const [over, setOver] = useState(false)
  const [linkOpen, setLinkOpen] = useState(false)
  const [link, setLink] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const depth = useRef(0)

  const accept = (list: FileList | File[] | null) => {
    const files = Array.from(list ?? [])
    if (!files.length) return
    setError("")
    onFiles(multiple ? files : files.slice(0, 1))
  }

  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    const files = event.clipboardData?.files
    if (files?.length) accept(files)
  })

  useEffect(() => {
    const listen = (event: ClipboardEvent) => onPaste(event)
    window.addEventListener("paste", listen)
    return () => window.removeEventListener("paste", listen)
  }, [])

  const openLink = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError("")
    try {
      onFiles([await loadFromLink(link.trim())])
      setLink("")
      setLinkOpen(false)
    } catch (err) {
      setError(errorMessage(err, "That link is not valid"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <div
        data-over={over}
        onDragEnter={(event) => {
          event.preventDefault()
          depth.current++
          setOver(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => {
          depth.current--
          if (depth.current <= 0) setOver(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          depth.current = 0
          setOver(false)
          accept(event.dataTransfer.files)
        }}
        className={cn(
          "border-input bg-card data-[over=true]:border-brand data-[over=true]:bg-brand/5 flex flex-col items-center justify-center rounded-[12px] border border-dashed px-4 text-center transition-colors duration-150",
          compact
            ? "gap-3 py-4 sm:flex-row sm:justify-between sm:gap-6 sm:px-5"
            : "gap-4 py-12 sm:py-16"
        )}
      >
        {!compact && (
          <span className="border-border bg-secondary text-brand grid size-12 place-items-center rounded-[12px] border">
            <ImageIcon className="size-5" />
          </span>
        )}
        <div className={cn("space-y-1", compact && "sm:text-left")}>
          <p className="text-foreground text-sm font-medium">
            {title}, or paste one
          </p>
          <p
            className={cn(
              "text-muted-foreground text-[0.8125rem] leading-relaxed",
              !compact && "max-w-md"
            )}
          >
            {hint}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <label
            className={buttonVariants({
              className:
                "focus-within:ring-ring/50 cursor-pointer focus-within:ring-[3px]",
            })}
          >
            <Upload />
            {multiple ? "Choose images" : "Choose image"}
            <input
              type="file"
              accept={IMAGE_ACCEPT}
              multiple={multiple}
              className="sr-only"
              onChange={(event) => {
                accept(event.target.files)
                event.target.value = ""
              }}
            />
          </label>
          <Button
            type="button"
            variant="ghost"
            aria-expanded={linkOpen}
            onClick={() => setLinkOpen(!linkOpen)}
          >
            <Link2 />
            From a link
          </Button>
        </div>
      </div>
      {linkOpen && (
        <form onSubmit={openLink} className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 basis-60 space-y-1.5">
            <Label htmlFor="image-link">Image link</Label>
            <Input
              id="image-link"
              type="url"
              required
              value={link}
              placeholder="https://example.com/photo.jpg"
              onChange={(event) => setLink(event.target.value)}
            />
          </div>
          <Button type="submit" variant="outline" disabled={loading}>
            {loading ? "Loading" : "Open image"}
          </Button>
        </form>
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
    </div>
  )
}

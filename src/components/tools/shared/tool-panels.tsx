"use client"

import { useEffect, useRef, type ReactNode } from "react"
import QRCodeStyling from "qr-code-styling"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CopyButton } from "@/components/common"
import {
  AlertCircle,
  AlertTriangle,
  Download,
  Upload,
} from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  )
}

export function WarningList({ items }: { items: string[] }) {
  if (items.length === 0) return null
  return (
    <ul className="space-y-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
      {items.map((w, i) => (
        <li key={`${i}-${w}`} className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="min-w-0 break-words">{w}</span>
        </li>
      ))}
    </ul>
  )
}

export function EmptyOutput({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "text-muted-foreground border-border flex min-h-[200px] items-center justify-center rounded-md border border-dashed p-6 text-center text-sm",
        className
      )}
    >
      {children}
    </div>
  )
}

interface FileButtonProps {
  children: ReactNode
  label: string
  accept?: string
  multiple?: boolean
  disabled?: boolean
  onFiles: (files: File[]) => void
}

export function FileButton({
  children,
  label,
  accept,
  multiple,
  disabled,
  onFiles,
}: FileButtonProps) {
  return (
    <Button
      asChild
      variant="outline"
      className={cn(
        "focus-within:ring-ring/50 focus-within:ring-2",
        disabled && "pointer-events-none opacity-50"
      )}
    >
      <label className="cursor-pointer">
        <Upload className="h-4 w-4" />
        {children}
        <input
          type="file"
          aria-label={label}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? [])
            e.target.value = ""
            if (files.length) onFiles(files)
          }}
        />
      </label>
    </Button>
  )
}

interface SelectFieldProps<T extends string> {
  id: string
  label: string
  value: T
  options: Array<{ id: T; label: string }>
  onChange: (value: T) => void
  className?: string
}

export function SelectField<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  className,
}: SelectFieldProps<T>) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}

export function downloadText(
  filename: string,
  text: string,
  type = "text/plain"
) {
  const blob = new Blob([text], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

interface CodeOutputCardProps {
  title: string
  code: string
  language?: string
  filename?: string
  mime?: string
  empty?: ReactNode
  actions?: ReactNode
  minHeightClass?: string
}

export function CodeOutputCard({
  title,
  code,
  language = "text",
  filename,
  mime,
  empty = "Output will appear here",
  actions,
  minHeightClass = "min-h-[280px]",
}: CodeOutputCardProps) {
  return (
    <Card className="min-w-0">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">{title}</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {filename && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!code}
                onClick={() => downloadText(filename, code, mime)}
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            )}
            <CopyButton text={code} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="min-w-0 pt-0">
        {code ? (
          <CodeHighlighter language={language} className={minHeightClass}>
            {code}
          </CodeHighlighter>
        ) : (
          <EmptyOutput className={minHeightClass}>{empty}</EmptyOutput>
        )}
      </CardContent>
    </Card>
  )
}

interface QrPreviewProps {
  data: string
  size?: number
  filename: string
  label: string
}

export function QrPreview({
  data,
  size = 240,
  filename,
  label,
}: QrPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const qrRef = useRef<QRCodeStyling | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const qr = new QRCodeStyling({
      width: size,
      height: size,
      type: "svg",
      margin: 8,
      data: data || " ",
      qrOptions: { errorCorrectionLevel: "M" },
      dotsOptions: { type: "square", color: "#000000" },
      cornersSquareOptions: { type: "square", color: "#000000" },
      backgroundOptions: { color: "#ffffff" },
    })
    qrRef.current = qr
    container.innerHTML = ""
    qr.append(container)
    return () => {
      container.innerHTML = ""
      qrRef.current = null
    }
  }, [data, size])

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={containerRef}
        role="img"
        aria-label={label}
        className="overflow-hidden rounded-md border bg-white [&_svg]:block"
        style={{ width: size, height: size }}
      />
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!data}
          onClick={() =>
            void qrRef.current?.download({ name: filename, extension: "png" })
          }
        >
          <Download className="h-4 w-4" />
          PNG
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!data}
          onClick={() =>
            void qrRef.current?.download({ name: filename, extension: "svg" })
          }
        >
          <Download className="h-4 w-4" />
          SVG
        </Button>
      </div>
    </div>
  )
}

export type FindingTone = "pass" | "info" | "warn" | "fail"

const TONE_STYLE: Record<FindingTone, { label: string; className: string }> = {
  pass: {
    label: "Pass",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  info: {
    label: "Info",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  warn: {
    label: "Warn",
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  fail: {
    label: "Fail",
    className: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
  },
}

export function FindingList({
  items,
}: {
  items: Array<{
    level: FindingTone
    title: string
    detail?: string
    fix?: string
  }>
}) {
  if (items.length === 0) return null
  return (
    <ul className="divide-y rounded-md border">
      {items.map((f, i) => (
        <li
          key={`${i}-${f.title}`}
          className="grid gap-1.5 p-3 text-sm sm:grid-cols-[64px_1fr]"
        >
          <span
            className={`h-fit w-fit rounded border px-1.5 py-0.5 text-xs font-medium ${TONE_STYLE[f.level].className}`}
          >
            {TONE_STYLE[f.level].label}
          </span>
          <div className="min-w-0 space-y-1">
            <div className="font-medium break-words">{f.title}</div>
            {f.detail && (
              <div className="text-muted-foreground break-words">
                {f.detail}
              </div>
            )}
            {f.fix && (
              <code className="bg-muted block rounded px-2 py-1 font-mono text-xs break-all">
                {f.fix}
              </code>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

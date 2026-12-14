"use client"

import { useEffect, useRef, type ReactNode } from "react"
import QRCodeStyling from "qr-code-styling"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CopyButton } from "@/components/common"
import { AlertCircle, AlertTriangle, Download } from "@/components/icons"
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

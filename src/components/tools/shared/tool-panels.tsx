"use client"

import { useEffect, useRef, type ReactNode } from "react"
import QRCodeStyling from "qr-code-styling"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CopyButton } from "@/components/common/copy-button"
import { Download } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

import { downloadText, EmptyOutput } from "./panel-basics"

export * from "./panel-basics"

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

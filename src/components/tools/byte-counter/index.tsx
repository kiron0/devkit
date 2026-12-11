"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeBytes, formatByteSize } from "@/lib/tools/text-metrics"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_BYTE_TEXT = "DevKit 🚀 café — UTF-8 multibyte test!"

export function ByteCounter() {
  const [text, setText] = useState("")

  const bytes = useMemo(() => analyzeBytes(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Byte Counter"
      description="Measure exact UTF-8 and UTF-16 byte sizes, Unicode code points, ASCII vs multibyte counts, and Base64/URL payload sizes"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setText(SAMPLE_BYTE_TEXT)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setText("")}
            disabled={!text}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton
            text={`UTF-8: ${bytes.utf8Bytes} B\nUTF-16: ${bytes.utf16Bytes} B\nCode Points: ${bytes.codePoints}`}
          />
        </ToolControls>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">UTF-8 Bytes</div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {bytes.utf8Bytes}
              </div>
              <div className="text-muted-foreground text-xs">
                {formatByteSize(bytes.utf8Bytes)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">UTF-16 Bytes</div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {bytes.utf16Bytes}
              </div>
              <div className="text-muted-foreground text-xs">
                {bytes.utf16CodeUnits} code units
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">Code Points</div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {bytes.codePoints}
              </div>
              <div className="text-muted-foreground text-xs">
                {bytes.multiByteCount} multibyte chars
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">
                Base64 Payload
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {bytes.base64Bytes} B
              </div>
              <div className="text-muted-foreground text-xs">
                URL-encoded: {bytes.urlEncodedBytes} B
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Payload Text</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste text, emojis, or CJK characters to check exact UTF-8/UTF-16 byte sizes..."
              className="min-h-[240px] font-mono text-sm"
            />
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div className="bg-secondary/30 rounded-md px-3 py-2">
                <div className="text-muted-foreground text-xs">
                  ASCII Characters
                </div>
                <div className="font-mono font-medium">{bytes.asciiCount}</div>
              </div>
              <div className="bg-secondary/30 rounded-md px-3 py-2">
                <div className="text-muted-foreground text-xs">
                  Multibyte Characters
                </div>
                <div className="font-mono font-medium">
                  {bytes.multiByteCount}
                </div>
              </div>
              <div className="bg-secondary/30 rounded-md px-3 py-2">
                <div className="text-muted-foreground text-xs">UTF-8 Bits</div>
                <div className="font-mono font-medium">
                  {bytes.utf8Bytes * 8} bits
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

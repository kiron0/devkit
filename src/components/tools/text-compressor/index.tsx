"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  compressTextLzwBase64,
  decompressTextLzwBase64,
} from "@/lib/tools/text-transforms"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import {
  AlertCircle,
  ArrowLeftRight,
  FileText,
  RotateCcw,
} from "@/components/icons"

const SAMPLE_REPETITIVE =
  "DevKit compression benchmark DevKit compression benchmark DevKit compression benchmark! Repeating phrases compress tightly with dictionary coding."

export function TextCompressor() {
  const [mode, setMode] = useState<"compress" | "decompress">("compress")
  const [input, setInput] = useState(SAMPLE_REPETITIVE)

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: "" }
    try {
      return mode === "compress"
        ? { output: compressTextLzwBase64(input), error: "" }
        : { output: decompressTextLzwBase64(input), error: "" }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Failed to process payload",
      }
    }
  }, [input, mode])

  const inBytes = new TextEncoder().encode(input).length
  const outBytes = new TextEncoder().encode(output).length
  const ratio =
    inBytes > 0 && mode === "compress" && output
      ? `${Math.round(((inBytes - outBytes) / inBytes) * 100)}%`
      : "0%"

  const swapMode = () => {
    setMode((m) => (m === "compress" ? "decompress" : "compress"))
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Text Compressor"
      description="Losslessly compress and decompress UTF-8 text to compact Base64 using client-side dictionary encoding"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as "compress" | "decompress")}
          >
            <TabsList>
              <TabsTrigger value="compress">Compress</TabsTrigger>
              <TabsTrigger value="decompress">Decompress</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={swapMode} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setMode("compress")
              setInput(SAMPLE_REPETITIVE)
            }}
          >
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>

          <div className="ml-auto flex flex-wrap gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              Input: {inBytes} B
            </Badge>
            <Badge variant="outline" className="font-mono text-xs">
              Output: {outBytes} B
            </Badge>
            {mode === "compress" && (
              <Badge variant="secondary" className="font-mono text-xs">
                Delta: {ratio}
              </Badge>
            )}
          </div>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {mode === "compress"
                  ? "Plain Text Input"
                  : "Compressed Base64 Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  mode === "compress"
                    ? "Enter plain text to compress..."
                    : "Paste compressed Base64 payload..."
                }
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {mode === "compress"
                    ? "Compressed Base64 Output"
                    : "Decompressed Text"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Result will appear here..."
                className="min-h-[240px] font-mono text-sm"
              />
              {error && (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

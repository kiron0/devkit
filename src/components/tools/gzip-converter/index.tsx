"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  gzipCompressString,
  gzipDecompressString,
} from "@/lib/tools/data-converters"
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

const SAMPLE_TEXT = "DevKit client-side GZip compression test. ".repeat(10)

export function GzipConverter() {
  const [mode, setMode] = useState<"compress" | "decompress">("compress")
  const [input, setInput] = useState(SAMPLE_TEXT)
  const [output, setOutput] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!input) {
        if (active) {
          setOutput("")
          setError("")
        }
        return
      }
      try {
        if (mode === "compress") {
          const res = await gzipCompressString(input)
          if (active) {
            setOutput(res.base64)
            setError("")
          }
        } else {
          const plain = await gzipDecompressString(input)
          if (active) {
            setOutput(plain)
            setError("")
          }
        }
      } catch (err) {
        if (active) {
          setOutput("")
          setError(
            err instanceof Error ? err.message : "GZip processing failed"
          )
        }
      }
    }
    void run()
    return () => {
      active = false
    }
  }, [input, mode])

  const inBytes = new TextEncoder().encode(input).length
  const outBytes = new TextEncoder().encode(output).length
  const swap = () => {
    setMode((m) => (m === "compress" ? "decompress" : "compress"))
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="GZip Converter"
      description="Compress UTF-8 text into compact Base64 payloads and decompress payloads locally using Web Streams / client dictionary coding"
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

          <Button variant="outline" onClick={swap} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setMode("compress")
              setInput(SAMPLE_TEXT)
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

          <div className="ml-auto flex gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              Input: {inBytes} B
            </Badge>
            <Badge variant="outline" className="font-mono text-xs">
              Output: {outBytes} B
            </Badge>
          </div>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {mode === "compress" ? "Plain Text" : "Compressed Base64"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  mode === "compress"
                    ? "Enter text to compress..."
                    : "Paste compressed Base64 string..."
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
                    ? "Compressed Output"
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

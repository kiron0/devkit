"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  bytesToHex,
  decodeBase58ToBytes,
  decodeBase58ToText,
  encodeBase58Bytes,
  encodeBase58Text,
  hexToBytes,
} from "@/lib/tools/string-encoders"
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

export function Base58EncoderDecoder() {
  const [mode, setMode] = useState<"encode" | "decode">("encode")
  const [format, setFormat] = useState<"utf8" | "hex">("utf8")
  const [input, setInput] = useState("Hello DevKit!")

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: "" }
    try {
      if (mode === "encode") {
        if (format === "hex") {
          return { output: encodeBase58Bytes(hexToBytes(input)), error: "" }
        }
        return { output: encodeBase58Text(input), error: "" }
      } else {
        if (format === "hex") {
          return { output: bytesToHex(decodeBase58ToBytes(input)), error: "" }
        }
        return { output: decodeBase58ToText(input), error: "" }
      }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Conversion failed",
      }
    }
  }, [input, mode, format])

  const swapDirection = () => {
    setMode((m) => (m === "encode" ? "decode" : "encode"))
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Base58 Encoder / Decoder"
      description="Encode and decode UTF-8 strings or hex bytes using the Bitcoin Base58 alphabet with leading zero-byte preservation"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as "encode" | "decode")}
          >
            <TabsList>
              <TabsTrigger value="encode">Encode</TabsTrigger>
              <TabsTrigger value="decode">Decode</TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs
            value={format}
            onValueChange={(v) => setFormat(v as "utf8" | "hex")}
          >
            <TabsList>
              <TabsTrigger value="utf8">UTF-8 Text</TabsTrigger>
              <TabsTrigger value="hex">Hex Bytes</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={swapDirection} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (format === "hex") {
                setInput(
                  mode === "encode"
                    ? "00010966776006953D55"
                    : "16UwLL9Risc3QfPqBUvKofHmBQ7wMtjvM"
                )
              } else {
                setInput(
                  mode === "encode" ? "Hello World!" : "2NEpo7TZRRrLZSi2U"
                )
              }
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
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {mode === "encode"
                  ? `Input (${format === "hex" ? "Hex" : "UTF-8"})`
                  : "Base58 Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  mode === "encode"
                    ? format === "hex"
                      ? "Enter hex bytes e.g. 0062e907..."
                      : "Enter text to Base58-encode..."
                    : "Enter Base58 string to decode..."
                }
                className="min-h-[220px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {mode === "encode"
                    ? "Base58 Output"
                    : `Decoded (${format === "hex" ? "Hex" : "UTF-8"})`}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Result will appear here..."
                className="min-h-[220px] font-mono text-sm"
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

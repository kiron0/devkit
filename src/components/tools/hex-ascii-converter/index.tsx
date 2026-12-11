"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  hexToTextSafe,
  textToHexFormatted,
  type HexDelimiter,
} from "@/lib/tools/data-converters"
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

export function HexAsciiConverter() {
  const [mode, setMode] = useState<"text-to-hex" | "hex-to-text">("text-to-hex")
  const [delimiter, setDelimiter] = useState<HexDelimiter>(" ")
  const [input, setInput] = useState("DevKit")

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: "" }
    try {
      return mode === "text-to-hex"
        ? { output: textToHexFormatted(input, delimiter), error: "" }
        : { output: hexToTextSafe(input), error: "" }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Conversion failed",
      }
    }
  }, [input, mode, delimiter])

  const swap = () => {
    setMode((m) => (m === "text-to-hex" ? "hex-to-text" : "text-to-hex"))
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Hex ⇄ ASCII Converter"
      description="Encode ASCII or UTF-8 text into delimited hex bytes (space, colon, 0x prefix, or packed) and decode hex payloads back"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as "text-to-hex" | "hex-to-text")}
          >
            <TabsList>
              <TabsTrigger value="text-to-hex">ASCII → Hex</TabsTrigger>
              <TabsTrigger value="hex-to-text">Hex → ASCII</TabsTrigger>
            </TabsList>
          </Tabs>

          {mode === "text-to-hex" && (
            <div className="flex items-center gap-2">
              <Label htmlFor="hex-delim" className="text-sm whitespace-nowrap">
                Separator
              </Label>
              <Select
                value={delimiter === "" ? "none" : delimiter}
                onValueChange={(v) =>
                  setDelimiter(v === "none" ? "" : (v as HexDelimiter))
                }
              >
                <SelectTrigger id="hex-delim" className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">Space (41 42)</SelectItem>
                  <SelectItem value="none">None (4142)</SelectItem>
                  <SelectItem value=":">Colon (41:42)</SelectItem>
                  <SelectItem value="0x">Prefix (0x41 0x42)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <Button variant="outline" onClick={swap} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(mode === "text-to-hex" ? "Hello!" : "48 65 6c 6c 6f 21")
            }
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
                {mode === "text-to-hex"
                  ? "ASCII / UTF-8 Text"
                  : "Hexadecimal Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  mode === "text-to-hex"
                    ? "Enter plain text..."
                    : "Enter hex bytes e.g. 48 65 6c 6c 6f or 0x48..."
                }
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {mode === "text-to-hex" ? "Hex Output" : "Decoded Text"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Converted output will appear here..."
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

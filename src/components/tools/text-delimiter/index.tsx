"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  transformDelimitedText,
  type QuoteWrap,
} from "@/lib/tools/text-transforms"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"

type PresetDelim =
  | "newline"
  | "comma"
  | "comma-space"
  | "tab"
  | "pipe"
  | "semicolon"
  | "space"
  | "custom"

function resolveDelimiter(preset: PresetDelim, custom: string): string {
  switch (preset) {
    case "newline":
      return "\n"
    case "comma":
      return ","
    case "comma-space":
      return ", "
    case "tab":
      return "\t"
    case "pipe":
      return "|"
    case "semicolon":
      return ";"
    case "space":
      return " "
    case "custom":
      return custom
  }
}

export function TextDelimiter() {
  const [input, setInput] = useState("alice\nbob\ncharlie\ndana")
  const [inPreset, setInPreset] = useState<PresetDelim>("newline")
  const [outPreset, setOutPreset] = useState<PresetDelim>("comma-space")
  const [customIn, setCustomIn] = useState(",")
  const [customOut, setCustomOut] = useState(", ")
  const [quoteWrap, setQuoteWrap] = useState<QuoteWrap>("single")
  const [trimItems, setTrimItems] = useState(true)
  const [ignoreEmpty, setIgnoreEmpty] = useState(true)
  const [csvAware, setCsvAware] = useState(true)

  const result = useMemo(
    () =>
      transformDelimitedText(input, {
        inDelim: resolveDelimiter(inPreset, customIn),
        outDelim: resolveDelimiter(outPreset, customOut),
        quoteWrap,
        trimItems,
        ignoreEmpty,
        csvAware,
      }),
    [
      input,
      inPreset,
      outPreset,
      customIn,
      customOut,
      quoteWrap,
      trimItems,
      ignoreEmpty,
      csvAware,
    ]
  )

  const swapDelimiters = () => {
    setInPreset(outPreset)
    setOutPreset(inPreset)
    setCustomIn(customOut)
    setCustomOut(customIn)
    if (result.output) setInput(result.output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Text Delimiter"
      description="Split text on any delimiter, unwrap CSV quotes, wrap tokens in single/double quotes or backticks, and join into clean lists or SQL clauses"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            variant="outline"
            onClick={swapDelimiters}
            disabled={!result.output}
          >
            <ArrowLeftRight className="h-4 w-4" />
            Swap Delimiters
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput('"alpha, one", "beta", "gamma"')}
          >
            <FileText className="h-4 w-4" />
            Sample CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <Badge variant="outline" className="ml-auto font-mono text-xs">
            Items: {result.itemCount}
          </Badge>
        </ToolControls>

        <Card>
          <CardContent className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="td-in" className="text-xs">
                Input Delimiter
              </Label>
              <Select
                value={inPreset}
                onValueChange={(v) => setInPreset(v as PresetDelim)}
              >
                <SelectTrigger id="td-in">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newline">Newline (\n)</SelectItem>
                  <SelectItem value="comma">Comma (,)</SelectItem>
                  <SelectItem value="tab">Tab (\t)</SelectItem>
                  <SelectItem value="pipe">Pipe (|)</SelectItem>
                  <SelectItem value="semicolon">Semicolon (;)</SelectItem>
                  <SelectItem value="space">Space ( )</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              {inPreset === "custom" && (
                <Input
                  aria-label="Custom input delimiter"
                  value={customIn}
                  onChange={(e) => setCustomIn(e.target.value)}
                  className="font-mono text-xs"
                />
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="td-out" className="text-xs">
                Output Delimiter
              </Label>
              <Select
                value={outPreset}
                onValueChange={(v) => setOutPreset(v as PresetDelim)}
              >
                <SelectTrigger id="td-out">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="comma-space">
                    Comma + Space (, )
                  </SelectItem>
                  <SelectItem value="comma">Comma (,)</SelectItem>
                  <SelectItem value="newline">Newline (\n)</SelectItem>
                  <SelectItem value="tab">Tab (\t)</SelectItem>
                  <SelectItem value="pipe">Pipe (|)</SelectItem>
                  <SelectItem value="semicolon">Semicolon (;)</SelectItem>
                  <SelectItem value="space">Space ( )</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              {outPreset === "custom" && (
                <Input
                  aria-label="Custom output delimiter"
                  value={customOut}
                  onChange={(e) => setCustomOut(e.target.value)}
                  className="font-mono text-xs"
                />
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="td-quote" className="text-xs">
                Quote Wrapping
              </Label>
              <Select
                value={quoteWrap}
                onValueChange={(v) => setQuoteWrap(v as QuoteWrap)}
              >
                <SelectTrigger id="td-quote">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="single">
                    Single Quotes (&apos;x&apos;)
                  </SelectItem>
                  <SelectItem value="double">
                    Double Quotes (&quot;x&quot;)
                  </SelectItem>
                  <SelectItem value="backtick">Backticks (`x`)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="td-trim" className="text-xs">
                  Trim items
                </Label>
                <Switch
                  id="td-trim"
                  checked={trimItems}
                  onCheckedChange={setTrimItems}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="td-empty" className="text-xs">
                  Ignore empty
                </Label>
                <Switch
                  id="td-empty"
                  checked={ignoreEmpty}
                  onCheckedChange={setIgnoreEmpty}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="td-csv" className="text-xs">
                  CSV quote-aware
                </Label>
                <Switch
                  id="td-csv"
                  checked={csvAware}
                  onCheckedChange={setCsvAware}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Source Text</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste delimited items..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Rejoined Output</CardTitle>
                <CopyButton text={result.output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                readOnly
                value={result.output}
                placeholder="Joined output will appear here..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { processLines, type SortMode } from "@/lib/tools/text-transforms"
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
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_LIST = `item-10
item-2
Apple
apple

item-1
item-2`

export function LineSortDedupe() {
  const [input, setInput] = useState(SAMPLE_LIST)
  const [sortMode, setSortMode] = useState<SortMode>("natural")
  const [dedupe, setDedupe] = useState(true)
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [trimLines, setTrimLines] = useState(true)
  const [removeEmpty, setRemoveEmpty] = useState(true)
  const [prefix, setPrefix] = useState("")
  const [suffix, setSuffix] = useState("")

  const result = useMemo(
    () =>
      processLines(input, {
        sortMode,
        dedupe,
        caseSensitive,
        trimLines,
        removeEmpty,
        prefix,
        suffix,
      }),
    [
      input,
      sortMode,
      dedupe,
      caseSensitive,
      trimLines,
      removeEmpty,
      prefix,
      suffix,
    ]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Line Sort & Dedupe"
      description="Sort lines alphabetically, naturally, or by length, deduplicate repeating rows, filter blanks, and add prefixes or suffixes"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label
              htmlFor="line-sort-mode"
              className="text-sm whitespace-nowrap"
            >
              Sort Order
            </Label>
            <Select
              value={sortMode}
              onValueChange={(v) => setSortMode(v as SortMode)}
            >
              <SelectTrigger id="line-sort-mode" className="w-[175px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Keep Order</SelectItem>
                <SelectItem value="asc">A → Z</SelectItem>
                <SelectItem value="desc">Z → A</SelectItem>
                <SelectItem value="natural">Natural Numeric</SelectItem>
                <SelectItem value="length-asc">Shortest First</SelectItem>
                <SelectItem value="length-desc">Longest First</SelectItem>
                <SelectItem value="reverse">Reverse Order</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button variant="outline" onClick={() => setInput(SAMPLE_LIST)}>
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
              Lines: {result.outputCount} / {result.inputCount}
            </Badge>
            <Badge variant="secondary" className="font-mono text-xs">
              Duplicates Removed: {result.duplicatesRemoved}
            </Badge>
          </div>
        </ToolControls>

        <Card>
          <CardContent className="grid grid-cols-2 gap-4 pt-6 sm:grid-cols-3 lg:grid-cols-6">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="ls-dedupe" className="text-sm">
                Deduplicate
              </Label>
              <Switch
                id="ls-dedupe"
                checked={dedupe}
                onCheckedChange={setDedupe}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="ls-case" className="text-sm">
                Case Sensitive
              </Label>
              <Switch
                id="ls-case"
                checked={caseSensitive}
                onCheckedChange={setCaseSensitive}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="ls-trim" className="text-sm">
                Trim Lines
              </Label>
              <Switch
                id="ls-trim"
                checked={trimLines}
                onCheckedChange={setTrimLines}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="ls-empty" className="text-sm">
                Drop Blank
              </Label>
              <Switch
                id="ls-empty"
                checked={removeEmpty}
                onCheckedChange={setRemoveEmpty}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ls-prefix" className="text-xs">
                Line Prefix
              </Label>
              <Input
                id="ls-prefix"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                placeholder="e.g. - "
                className="h-8 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ls-suffix" className="text-xs">
                Line Suffix
              </Label>
              <Input
                id="ls-suffix"
                value={suffix}
                onChange={(e) => setSuffix(e.target.value)}
                placeholder="e.g. ,"
                className="h-8 font-mono text-xs"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Input Lines</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter one item per line..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Processed Lines</CardTitle>
                <CopyButton text={result.output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                readOnly
                value={result.output}
                placeholder="Sorted lines will appear here..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

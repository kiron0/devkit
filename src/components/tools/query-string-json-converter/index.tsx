"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { jsonToQueryString, queryStringToJson } from "@/lib/tools/dev-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_QS =
  "https://shop.example.com/search?q=mechanical+keyboard&page=2&inStock=true&tag=wireless&tag=rgb"

const SAMPLE_JSON = `{
  "q": "mechanical keyboard",
  "page": 2,
  "inStock": true,
  "tag": ["wireless", "rgb"]
}`

export function QueryStringJsonConverter() {
  const [direction, setDirection] = useState<"qs-to-json" | "json-to-qs">(
    "qs-to-json"
  )
  const [input, setInput] = useState(SAMPLE_QS)
  const [coerceTypes, setCoerceTypes] = useState(true)
  const [bracketArrays, setBracketArrays] = useState(false)

  const result = useMemo(() => {
    if (direction === "qs-to-json") {
      const res = queryStringToJson(input, { coerceTypes })
      return { output: res.json, error: res.error, count: res.count }
    }
    const res = jsonToQueryString(input, {
      prefixQuestion: true,
      bracketArrays,
    })
    return { output: res.queryString, error: res.error, count: 0 }
  }, [direction, input, coerceTypes, bracketArrays])

  const swap = () => {
    setDirection((d) => (d === "qs-to-json" ? "json-to-qs" : "qs-to-json"))
    if (result.output && !result.error) {
      setInput(result.output)
    }
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Query String ↔ JSON Converter"
      description="Convert URL query parameters or full URLs into typed JSON objects and serialize JSON payloads back into URLSearchParams"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={direction}
            onValueChange={(v) =>
              setDirection(v as "qs-to-json" | "json-to-qs")
            }
          >
            <TabsList>
              <TabsTrigger value="qs-to-json">Query → JSON</TabsTrigger>
              <TabsTrigger value="json-to-qs">JSON → Query</TabsTrigger>
            </TabsList>
          </Tabs>

          {direction === "qs-to-json" ? (
            <div className="flex items-center gap-2">
              <Switch
                id="qs-coerce"
                checked={coerceTypes}
                onCheckedChange={setCoerceTypes}
              />
              <Label htmlFor="qs-coerce" className="text-sm">
                Coerce Numbers & Booleans
              </Label>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Switch
                id="qs-brackets"
                checked={bracketArrays}
                onCheckedChange={setBracketArrays}
              />
              <Label htmlFor="qs-brackets" className="text-sm">
                Use [] for Arrays
              </Label>
            </div>
          )}

          <Button variant="outline" onClick={swap} disabled={!!result.error}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(direction === "qs-to-json" ? SAMPLE_QS : SAMPLE_JSON)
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
                {direction === "qs-to-json"
                  ? "URL or Query String"
                  : "JSON Object"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Converter Input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  direction === "qs-to-json"
                    ? "Paste URL or ?foo=bar&baz=1..."
                    : '{"foo":"bar"}'
                }
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {direction === "qs-to-json"
                    ? "JSON Output"
                    : "Query String Output"}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {direction === "qs-to-json" && !result.error && (
                    <Badge variant="outline">{result.count} params</Badge>
                  )}
                  <CopyButton text={result.output} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {result.error ? (
                <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                  {result.error}
                </div>
              ) : (
                <Textarea
                  aria-label="Converter Output"
                  readOnly
                  value={result.output}
                  className="min-h-[260px] font-mono text-sm"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  decodeHtmlEntities,
  encodeHtmlEntities,
  type HtmlEntityMode,
} from "@/lib/tools/string-encoders"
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
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_HTML = `<div class="card">5 > 3 & "DevKit" © 2026 — Café 🚀</div>`

export function HtmlEntitiesEncoderDecoder() {
  const [direction, setDirection] = useState<"encode" | "decode">("encode")
  const [encodeMode, setEncodeMode] = useState<HtmlEntityMode>("named")
  const [input, setInput] = useState(SAMPLE_HTML)

  const output = useMemo(() => {
    if (!input) return ""
    return direction === "encode"
      ? encodeHtmlEntities(input, encodeMode)
      : decodeHtmlEntities(input)
  }, [input, direction, encodeMode])

  const swapDirection = () => {
    setDirection((d) => (d === "encode" ? "decode" : "encode"))
    setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="HTML Entities Encoder/Decoder"
      description="Encode unsafe HTML characters and Unicode symbols into named, decimal, or hex entities, or decode entities back to plain text"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={direction}
            onValueChange={(v) => setDirection(v as "encode" | "decode")}
          >
            <TabsList>
              <TabsTrigger value="encode">Encode</TabsTrigger>
              <TabsTrigger value="decode">Decode</TabsTrigger>
            </TabsList>
          </Tabs>

          {direction === "encode" && (
            <div className="flex items-center gap-2">
              <Label
                htmlFor="entity-mode"
                className="text-sm whitespace-nowrap"
              >
                Entity Style
              </Label>
              <Select
                value={encodeMode}
                onValueChange={(v) => setEncodeMode(v as HtmlEntityMode)}
              >
                <SelectTrigger id="entity-mode" className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimal">
                    Minimal (&lt;&gt;&amp;&quot;&#39;)
                  </SelectItem>
                  <SelectItem value="named">Named + Numeric</SelectItem>
                  <SelectItem value="numeric">Decimal (&#123;)</SelectItem>
                  <SelectItem value="all-non-ascii">
                    Named + Hex (&#x1F;)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <Button variant="outline" onClick={swapDirection} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(
                direction === "encode"
                  ? SAMPLE_HTML
                  : "&lt;p&gt;Price: &euro;99 &mdash; &copy; 2026 &#x1F680;&lt;/p&gt;"
              )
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
                {direction === "encode"
                  ? "Plain HTML / Text"
                  : "Encoded Entities"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter text or HTML entities..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {direction === "encode"
                    ? "HTML Entities Output"
                    : "Decoded Text"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Converted output will appear here..."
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

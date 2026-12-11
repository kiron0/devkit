"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { applyCaesarCipher, applyRot47 } from "@/lib/tools/text-transforms"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"

export function Rot13EncoderDecoder() {
  const [cipher, setCipher] = useState<"rot13" | "caesar" | "rot47">("rot13")
  const [shift, setShift] = useState(3)
  const [input, setInput] = useState("Hello DevKit 2026!")

  const output = useMemo(() => {
    if (!input) return ""
    if (cipher === "rot47") return applyRot47(input)
    if (cipher === "caesar") return applyCaesarCipher(input, shift)
    return applyCaesarCipher(input, 13)
  }, [input, cipher, shift])

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="ROT13 Encoder / Decoder"
      description="Encode or decode messages using reversible ROT13, custom Caesar shift (ROT-N), or ASCII ROT47 substitution"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={cipher}
            onValueChange={(v) => setCipher(v as "rot13" | "caesar" | "rot47")}
          >
            <TabsList>
              <TabsTrigger value="rot13">ROT13</TabsTrigger>
              <TabsTrigger value="caesar">Custom Shift</TabsTrigger>
              <TabsTrigger value="rot47">ROT47 (ASCII)</TabsTrigger>
            </TabsList>
          </Tabs>

          {cipher === "caesar" && (
            <div className="flex items-center gap-2">
              <Label
                htmlFor="caesar-shift"
                className="text-sm whitespace-nowrap"
              >
                Shift
              </Label>
              <Input
                id="caesar-shift"
                type="number"
                min={-25}
                max={25}
                value={shift}
                onChange={(e) => setShift(Number(e.target.value) || 0)}
                className="w-20 font-mono"
              />
            </div>
          )}

          <Button
            variant="outline"
            onClick={() => setInput(output)}
            disabled={!output}
          >
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button variant="outline" onClick={() => setInput("Uryyb Jbeyq!")}>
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
              <CardTitle className="text-lg">Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter text to shift..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Cipher Output</CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Transformed text will appear here..."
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

"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertBinaryDecimal } from "@/lib/tools/data-converters"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { AlertCircle, ArrowLeftRight } from "@/components/icons"

export function BinaryToDecimalConverter() {
  const [mode, setMode] = useState<"binary" | "decimal">("binary")
  const [input, setInput] = useState("101010")

  const result = useMemo(() => convertBinaryDecimal(input, mode), [input, mode])

  const swap = () => {
    const nextMode = mode === "binary" ? "decimal" : "binary"
    if (result.valid) {
      setInput(nextMode === "binary" ? result.binary : result.decimal)
    }
    setMode(nextMode)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Binary to Decimal Converter"
      description="Convert arbitrarily large binary sequences and decimal integers with nibble grouping, bit length, octal, and hex outputs"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Tabs
                value={mode}
                onValueChange={(v) => setMode(v as "binary" | "decimal")}
              >
                <TabsList>
                  <TabsTrigger value="binary">Binary → Decimal</TabsTrigger>
                  <TabsTrigger value="decimal">Decimal → Binary</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex items-center gap-2">
                {result.valid && (
                  <Badge variant="outline" className="font-mono text-xs">
                    {result.bitLength} bit{result.bitLength === 1 ? "" : "s"}
                  </Badge>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={swap}
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  Swap
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="bin-dec-input">
                {mode === "binary"
                  ? "Binary Input (base 2)"
                  : "Decimal Input (base 10)"}
              </Label>
              <Input
                id="bin-dec-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={mode === "binary" ? "e.g. 1010 1100" : "e.g. 42"}
                className="font-mono text-base"
              />
            </div>

            {!result.valid && result.error ? (
              <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{result.error}</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Decimal (Base 10)",
                    value: result.decimal,
                    testId: "res-decimal",
                  },
                  {
                    label: "Binary (Base 2)",
                    value: result.binary,
                    testId: "res-binary",
                  },
                  {
                    label: "Grouped Nibbles",
                    value: result.groupedBinary,
                    testId: "res-grouped",
                  },
                  {
                    label: "Hexadecimal / Octal",
                    value: `0x${result.hex} (oct ${result.octal})`,
                    testId: "res-hexoct",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-secondary/30 flex items-center justify-between gap-2 rounded-lg border p-3"
                  >
                    <div className="min-w-0">
                      <div className="text-muted-foreground text-xs">
                        {item.label}
                      </div>
                      <div
                        data-testid={item.testId}
                        className="mt-1 truncate font-mono text-sm font-semibold"
                      >
                        {item.value}
                      </div>
                    </div>
                    <CopyButton text={item.value} size="sm" variant="ghost" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

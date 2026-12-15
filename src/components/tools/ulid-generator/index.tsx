"use client"

import { useMemo, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  decodeUlid,
  generateUlid,
  type UlidMonotonicState,
} from "@/lib/tools/dev-tools"
import { useClientValue } from "@/hooks/use-client-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Hash, RefreshCw } from "@/components/icons"

let seedUlids: string[] | null = null
const getSeedUlids = () => {
  if (!seedUlids) {
    const state: UlidMonotonicState = { lastTime: 0, lastRandom: [] }
    const now = Date.now()
    seedUlids = Array.from({ length: 5 }, () => generateUlid(now, state))
  }
  return seedUlids
}
const NO_ULIDS: string[] = []

export function UlidGenerator() {
  const monotonicRef = useRef<UlidMonotonicState>({
    lastTime: 0,
    lastRandom: [],
  })
  const [count, setCount] = useState(5)
  const [monotonic, setMonotonic] = useState(true)
  const seed = useClientValue(getSeedUlids, NO_ULIDS)
  const [generated, setUlids] = useState<string[] | null>(null)
  const [inspected, setInspectInput] = useState<string | null>(null)
  const ulids = generated ?? seed
  const inspectInput = inspected ?? ulids[0] ?? ""

  const handleGenerate = () => {
    const safeCount = Math.max(1, Math.min(50, count))
    const now = Date.now()
    const state = monotonic ? monotonicRef.current : undefined
    const batch = Array.from({ length: safeCount }, () =>
      generateUlid(now, state)
    )
    setUlids(batch)
    setInspectInput(batch[0] ?? "")
  }

  const decoded = useMemo(() => decodeUlid(inspectInput), [inspectInput])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="ULID Generator"
      description="Generate lexicographically sortable 128-bit Crockford Base32 ULIDs with optional monotonic ordering and inspect embedded timestamps"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="ulid-count" className="text-sm whitespace-nowrap">
              Quantity
            </Label>
            <Input
              id="ulid-count"
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(Number(e.target.value) || 1)}
              className="w-[80px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="ulid-monotonic"
              checked={monotonic}
              onCheckedChange={setMonotonic}
            />
            <Label htmlFor="ulid-monotonic" className="text-sm">
              Monotonic Same-ms
            </Label>
          </div>

          <Button onClick={handleGenerate}>
            <RefreshCw className="h-4 w-4" />
            Generate ULIDs
          </Button>
          <CopyButton text={ulids.join("\n")} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Hash className="h-5 w-5" />
                Generated ULIDs ({ulids.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Generated ULIDs"
                readOnly
                value={ulids.join("\n")}
                className="min-h-[220px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Decode & Verify ULID</CardTitle>
                <Badge variant={decoded.valid ? "secondary" : "destructive"}>
                  {decoded.valid ? "Valid ULID" : "Invalid"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <Label htmlFor="ulid-inspect">ULID String</Label>
                <Input
                  id="ulid-inspect"
                  value={inspectInput}
                  onChange={(e) => setInspectInput(e.target.value)}
                  placeholder="Enter 26-char Crockford Base32 ULID..."
                  className="font-mono text-sm"
                />
              </div>

              {decoded.valid ? (
                <div className="bg-muted/40 space-y-2 rounded-lg border p-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Canonical</span>
                    <span className="min-w-0 font-mono font-medium break-all">
                      {decoded.normalized}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">UTC Timestamp</span>
                    <span className="font-mono">{decoded.isoDate}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Epoch (ms)</span>
                    <span className="font-mono">{decoded.timestampMs}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">
                      80-bit Randomness
                    </span>
                    <span className="font-mono">{decoded.randomPart}</span>
                  </div>
                </div>
              ) : (
                <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                  {decoded.error}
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

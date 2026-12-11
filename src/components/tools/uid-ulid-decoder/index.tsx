"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { decodeUniversalId } from "@/lib/tools/dev-tools-part2"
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
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Fingerprint, RotateCcw } from "@/components/icons"

const SAMPLES = [
  { label: "UUID v7", value: "01955c6e-9d1a-7b3c-8f12-3456789abcde" },
  { label: "ULID", value: "01ARYZ6S41TSV4RRFFQ69G5FAV" },
  { label: "ObjectId", value: "65f1b2c3d4e5f60718293a4b" },
  { label: "Snowflake", value: "1234567890123456789" },
]

export function UidUlidDecoder() {
  const [idInput, setIdInput] = useState(SAMPLES[0].value)
  const [snowflakeEpoch, setSnowflakeEpoch] = useState("1420070400000")

  const decoded = useMemo(
    () => decodeUniversalId(idInput, Number(snowflakeEpoch)),
    [idInput, snowflakeEpoch]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="UID / ULID Decoder"
      description="Auto-detect and inspect UUID (v1-v7), Crockford Base32 ULID, MongoDB ObjectId, and 64-bit Snowflake IDs"
    >
      <div className="space-y-6">
        <ToolControls>
          {SAMPLES.map((s) => (
            <Button
              key={s.label}
              size="sm"
              variant="outline"
              onClick={() => setIdInput(s.value)}
            >
              {s.label}
            </Button>
          ))}

          <div className="flex items-center gap-2">
            <Label htmlFor="uid-epoch" className="text-sm whitespace-nowrap">
              Snowflake Epoch
            </Label>
            <Select value={snowflakeEpoch} onValueChange={setSnowflakeEpoch}>
              <SelectTrigger id="uid-epoch" className="w-[155px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1420070400000">Discord (2015)</SelectItem>
                <SelectItem value="1288834974657">
                  Twitter / X (2010)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            onClick={() => setIdInput("")}
            disabled={!idInput}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Fingerprint className="h-5 w-5" />
                Identifier Inspection
              </CardTitle>
              <Badge variant={decoded.valid ? "secondary" : "destructive"}>
                {decoded.valid ? decoded.kind : "Unrecognized"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-2">
              <Label htmlFor="uid-input">ID String</Label>
              <div className="flex gap-2">
                <Input
                  id="uid-input"
                  value={idInput}
                  onChange={(e) => setIdInput(e.target.value)}
                  placeholder="Paste a UUID, ULID, ObjectId or Snowflake"
                  className="font-mono text-sm"
                />
                <CopyButton text={decoded.canonical} />
              </div>
            </div>

            {decoded.valid ? (
              <div className="bg-muted/40 space-y-2 rounded-lg border p-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Canonical</span>
                  <span className="min-w-0 font-mono font-medium break-all">
                    {decoded.canonical}
                  </span>
                </div>
                {decoded.details.map((row) => (
                  <div key={row.label} className="flex justify-between gap-4">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="min-w-0 text-right font-mono break-all">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                {decoded.error}
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  computeAllChecksums,
  validateCheckDigits,
} from "@/lib/tools/binary-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CheckCircle, Upload, XCircle } from "@/components/icons"
import { ErrorNote } from "@/components/tools/shared/tool-panels"

type InputMode = "text" | "hex" | "file"

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/0x/gi, "").replace(/[\s,:]/g, "")
  if (clean.length % 2 || !/^[0-9a-f]*$/i.test(clean))
    throw new Error("Hex input needs pairs of 0–9 and A–F")
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++)
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  return out
}

export function ChecksumCalculator() {
  const [mode, setMode] = useState<InputMode>("text")
  const [text, setText] = useState("123456789")
  const [file, setFile] = useState<{ name: string; bytes: Uint8Array } | null>(
    null
  )
  const [digits, setDigits] = useState("978-0-306-40615-7")

  const data = useMemo(() => {
    try {
      if (mode === "file") return { bytes: file?.bytes ?? null, error: "" }
      if (mode === "hex") return { bytes: hexToBytes(text), error: "" }
      return { bytes: new TextEncoder().encode(text), error: "" }
    } catch (err) {
      return {
        bytes: null,
        error: err instanceof Error ? err.message : "Invalid input",
      }
    }
  }, [mode, text, file])

  const rows = useMemo(
    () => (data.bytes ? computeAllChecksums(data.bytes) : []),
    [data.bytes]
  )
  const checks = useMemo(() => validateCheckDigits(digits), [digits])

  const features = getCommonFeatures(["REAL_TIME", "FILE_SUPPORT", "PRIVACY"])

  return (
    <ToolLayout
      title="Checksum Calculator"
      description="Compute CRC-32, CRC-32C, CRC-16 and CRC-8 variants, Adler-32, and Fletcher checksums for text, hex bytes, or files, and verify Luhn, EAN/UPC, and ISBN check digits"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Input</CardTitle>
                <Tabs
                  value={mode}
                  onValueChange={(v) => setMode(v as InputMode)}
                >
                  <TabsList>
                    <TabsTrigger value="text">UTF-8 text</TabsTrigger>
                    <TabsTrigger value="hex">Hex bytes</TabsTrigger>
                    <TabsTrigger value="file">File</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {mode === "file" ? (
                <div className="space-y-3">
                  <Button variant="outline" asChild>
                    <label className="cursor-pointer">
                      <Upload className="h-4 w-4" />
                      Choose file
                      <input
                        type="file"
                        className="sr-only"
                        onChange={async (e) => {
                          const f = e.target.files?.[0]
                          if (f)
                            setFile({
                              name: f.name,
                              bytes: new Uint8Array(await f.arrayBuffer()),
                            })
                        }}
                      />
                    </label>
                  </Button>
                  {file && (
                    <p className="text-sm">
                      <span className="font-medium break-all">{file.name}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {file.bytes.length.toLocaleString("en-US")} bytes
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                <Textarea
                  aria-label={mode === "hex" ? "Hex bytes" : "Text"}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-h-[160px] font-mono text-sm"
                  spellCheck={false}
                  placeholder={
                    mode === "hex" ? "31 32 33 34" : "Text to checksum"
                  }
                />
              )}
              {data.error && <ErrorNote>{data.error}</ErrorNote>}
              {data.bytes && (
                <p className="text-muted-foreground text-xs">
                  {data.bytes.length.toLocaleString("en-US")} bytes. The
                  standard check input is the text 123456789.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Checksums</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {rows.length ? (
                <ul className="divide-y rounded-md border">
                  {rows.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                    >
                      <span className="text-muted-foreground min-w-0">
                        {r.name}
                      </span>
                      <span className="flex items-center gap-2">
                        <code
                          className="font-mono font-medium"
                          title={`decimal ${r.decimal}`}
                        >
                          {r.hex}
                        </code>
                        <CopyButton text={r.hex} />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Add input to compute checksums.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Check digit validator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <Input
              aria-label="Number with check digit"
              value={digits}
              onChange={(e) => setDigits(e.target.value)}
              className="max-w-md font-mono"
              placeholder="Card number, EAN/UPC, ISBN"
            />
            {checks.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Enter digits to see which check-digit schemes apply.
              </p>
            ) : (
              <ul className="space-y-2">
                {checks.map((c) => (
                  <li
                    key={c.scheme}
                    className="flex flex-wrap items-center gap-2 text-sm"
                  >
                    {c.valid ? (
                      <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="text-destructive h-4 w-4" />
                    )}
                    <span className="font-medium">{c.scheme}</span>
                    {!c.valid && (
                      <Badge variant="outline">expected {c.expected}</Badge>
                    )}
                    <span className="text-muted-foreground">{c.detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

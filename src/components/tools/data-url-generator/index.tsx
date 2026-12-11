"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { encodeDataUrl, parseDataUrl } from "@/lib/tools/dev-tools-part2"
import { Badge } from "@/components/ui/badge"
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
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { RotateCcw } from "@/components/icons"

export function DataUrlGenerator() {
  const [text, setText] = useState(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#2563eb"/></svg>'
  )
  const [mime, setMime] = useState("image/svg+xml")
  const [asBase64, setAsBase64] = useState(true)
  const [uriInput, setUriInput] = useState(
    "data:text/plain;base64,SGVsbG8sIERldktpdCE="
  )

  const encoded = useMemo(
    () => encodeDataUrl(text, mime, asBase64),
    [text, mime, asBase64]
  )
  const decoded = useMemo(() => parseDataUrl(uriInput), [uriInput])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Data URL Generator"
      description="Encode UTF-8 text, JSON, CSS, or SVGs into Base64/percent-encoded data: URIs or decode existing data URLs offline"
    >
      <div className="space-y-6">
        <Tabs defaultValue="encode">
          <ToolControls>
            <TabsList>
              <TabsTrigger value="encode">Encode Data URL</TabsTrigger>
              <TabsTrigger value="decode">Decode Data URL</TabsTrigger>
            </TabsList>

            <Button
              variant="outline"
              onClick={() => {
                setText("")
                setUriInput("")
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
          </ToolControls>

          <TabsContent value="encode" className="mt-4 space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="du-mime" className="text-sm whitespace-nowrap">
                  MIME Type
                </Label>
                <Select value={mime} onValueChange={setMime}>
                  <SelectTrigger id="du-mime" className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image/svg+xml">image/svg+xml</SelectItem>
                    <SelectItem value="text/plain">text/plain</SelectItem>
                    <SelectItem value="text/html">text/html</SelectItem>
                    <SelectItem value="text/css">text/css</SelectItem>
                    <SelectItem value="application/json">
                      application/json
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="du-b64"
                  checked={asBase64}
                  onCheckedChange={setAsBase64}
                />
                <Label htmlFor="du-b64" className="text-sm">
                  Base64 Encode
                </Label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Source Payload</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Textarea
                    aria-label="Source Payload"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter text, JSON, HTML, or SVG..."
                    className="min-h-[240px] font-mono text-sm"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Generated Data URL
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {encoded.byteLength} B raw
                      </Badge>
                      <CopyButton text={encoded.dataUrl} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Textarea
                    aria-label="Generated Data URL"
                    readOnly
                    value={encoded.dataUrl}
                    className="min-h-[240px] font-mono text-xs break-all"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="decode" className="mt-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Data URL Input</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Textarea
                    aria-label="Data URL Input"
                    value={uriInput}
                    onChange={(e) => setUriInput(e.target.value)}
                    placeholder="Paste data:... URI..."
                    className="min-h-[240px] font-mono text-xs break-all"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Decoded Payload</CardTitle>
                    <div className="flex items-center gap-2">
                      {decoded.valid && (
                        <Badge variant="outline">
                          {decoded.mime} · {decoded.byteLength} B
                        </Badge>
                      )}
                      <CopyButton text={decoded.text} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {decoded.valid ? (
                    <Textarea
                      aria-label="Decoded Payload"
                      readOnly
                      value={decoded.text}
                      className="min-h-[240px] font-mono text-sm"
                    />
                  ) : (
                    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                      {decoded.error}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { detectImageMimeFromBase64, formatBytes } from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Download, RotateCcw, Upload } from "@/components/icons"

// 1x1 transparent PNG
const SAMPLE_PNG_B64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="

export function Base64ImageConverter() {
  const [rawBase64, setRawBase64] = useState(SAMPLE_PNG_B64)
  const [fileDataUrl, setFileDataUrl] = useState(SAMPLE_PNG_B64)

  const readerRef = useRef<FileReader | null>(null)

  useEffect(() => {
    return () => {
      readerRef.current?.abort()
    }
  }, [])

  const decoded = useMemo(
    () => detectImageMimeFromBase64(rawBase64),
    [rawBase64]
  )

  const handleFile = (file?: File) => {
    if (!file) return
    readerRef.current?.abort()
    const reader = new FileReader()
    readerRef.current = reader
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : ""
      if (res) {
        setFileDataUrl(res)
        setRawBase64(res)
      }
    }
    reader.readAsDataURL(file)
  }

  const features = getCommonFeatures(["PRIVACY", "COPY_READY", "REAL_TIME"])

  return (
    <ToolLayout
      title="Base64 Image Converter"
      description="Encode image files into Data URIs/HTML/CSS snippets or decode raw Base64 image strings with automatic magic-byte MIME detection"
    >
      <div className="space-y-6">
        <Tabs defaultValue="decode">
          <ToolControls>
            <TabsList>
              <TabsTrigger value="decode">Base64 → Image</TabsTrigger>
              <TabsTrigger value="encode">Image File → Base64</TabsTrigger>
            </TabsList>

            <Button
              variant="outline"
              onClick={() => {
                setRawBase64(SAMPLE_PNG_B64)
                setFileDataUrl(SAMPLE_PNG_B64)
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Sample
            </Button>
          </ToolControls>

          <TabsContent value="decode" className="mt-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    Base64 String or Data URL
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Textarea
                    aria-label="Base64 Input"
                    value={rawBase64}
                    onChange={(e) => setRawBase64(e.target.value)}
                    placeholder="Paste Base64 string (with or without data:image/... prefix)"
                    className="min-h-[240px] font-mono text-xs break-all"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Detected Format &amp; Preview
                    </CardTitle>
                    {decoded.valid && (
                      <Badge variant="secondary" data-testid="b64-mime">
                        {decoded.mime} ({decoded.extension.toUpperCase()}) ·{" "}
                        {formatBytes(decoded.byteLength)}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  {decoded.valid ? (
                    <>
                      <div className="bg-muted/20 flex min-h-[140px] items-center justify-center rounded-lg border p-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={decoded.dataUrl}
                          alt="Decoded image"
                          className="max-h-[160px] object-contain"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={decoded.dataUrl}
                          download={`decoded.${decoded.extension}`}
                        >
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4" />
                            Download .{decoded.extension}
                          </Button>
                        </a>
                        <CopyButton text={decoded.dataUrl} />
                      </div>
                    </>
                  ) : (
                    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                      {decoded.error}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="encode" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Upload Image to Encode
                  </CardTitle>
                  <CopyButton text={fileDataUrl} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <label className="text-muted-foreground hover:bg-muted/40 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed p-5 text-sm">
                  <Upload className="h-4 w-4" />
                  <span>Choose any image file to generate Base64 Data URL</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>
                <Textarea
                  readOnly
                  aria-label="Encoded Data URL"
                  value={fileDataUrl}
                  className="min-h-[180px] font-mono text-xs break-all"
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

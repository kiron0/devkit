"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateXmlDocument } from "@/lib/tools/validators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  FileText,
  RotateCcw,
} from "@/components/icons"

const VALID_XML = `<?xml version="1.0" encoding="UTF-8"?>
<catalog>
  <book id="bk101">
    <title>Clean Code</title>
    <available />
  </book>
</catalog>`

const BROKEN_XML = `<root>
  <item id=123>Tom & Jerry</wrong>
</root>
<extraRoot />`

export function XmlValidator() {
  const [xml, setXml] = useState(VALID_XML)

  const report = useMemo(() => validateXmlDocument(xml), [xml])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="XML Validator"
      description="Verify XML well-formedness including single root structure, balanced tags, quoted attributes, and entity escaping"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setXml(VALID_XML)}>
            <FileText className="h-4 w-4" />
            Valid Sample
          </Button>
          <Button variant="outline" onClick={() => setXml(BROKEN_XML)}>
            <AlertTriangle className="h-4 w-4" />
            Broken Sample
          </Button>
          <Button variant="outline" onClick={() => setXml("")} disabled={!xml}>
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">XML Input</CardTitle>
                <Badge variant="outline" className="font-mono text-xs">
                  {report.elementCount} elements
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={xml}
                onChange={(e) => setXml(e.target.value)}
                placeholder="Paste XML markup..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Well-Formedness Check</CardTitle>
                <Badge variant={report.valid ? "default" : "destructive"}>
                  {report.valid
                    ? "Valid XML"
                    : `${report.errors.length} Error(s)`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {report.errors.length === 0 ? (
                <div className="bg-secondary/30 flex items-center gap-2 rounded-md border p-4 text-sm">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span>XML document is well-formed.</span>
                </div>
              ) : (
                report.errors.map((e, idx) => (
                  <div
                    key={idx}
                    className="border-destructive/40 bg-destructive/10 flex items-start gap-2 rounded-md border p-3 text-sm"
                  >
                    <AlertCircle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <span className="font-mono text-xs font-semibold">
                        Line {e.line}:{" "}
                      </span>
                      <span>{e.message}</span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

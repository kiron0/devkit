"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { buildSandboxedHtmlDoc } from "@/lib/tools/dev-tools-part2"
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
import { Eye, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_HTML = `<main class="card">
  <h1>Sandboxed HTML Preview</h1>
  <p>Rendered inside an isolated iframe with custom styles.</p>
  <button id="btn">Click Count: 0</button>
</main>`

const SAMPLE_CSS = `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }
.card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
button { background: #0f172a; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; cursor: pointer; }`

const SAMPLE_JS = `let clicks = 0;
document.getElementById("btn")?.addEventListener("click", (e) => {
  clicks += 1;
  e.target.textContent = "Click Count: " + clicks;
});`

export function HtmlPreviewer() {
  const [html, setHtml] = useState(SAMPLE_HTML)
  const [css, setCss] = useState(SAMPLE_CSS)
  const [js, setJs] = useState(SAMPLE_JS)
  const [viewportWidth, setViewportWidth] = useState<
    "100%" | "768px" | "375px"
  >("100%")

  const srcDoc = useMemo(
    () => buildSandboxedHtmlDoc(html, css, js),
    [html, css, js]
  )
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="HTML Previewer"
      description="Author HTML, CSS, and JavaScript snippets with a sandboxed live iframe preview and responsive width toggles"
    >
      <div className="space-y-6">
        <ToolControls>
          {(["100%", "768px", "375px"] as const).map((w) => (
            <Button
              key={w}
              size="sm"
              variant={viewportWidth === w ? "secondary" : "outline"}
              onClick={() => setViewportWidth(w)}
            >
              {w === "100%" ? "Desktop" : w === "768px" ? "Tablet" : "Mobile"}
            </Button>
          ))}

          <Button
            variant="outline"
            onClick={() => {
              setHtml(SAMPLE_HTML)
              setCss(SAMPLE_CSS)
              setJs(SAMPLE_JS)
            }}
          >
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setHtml("")
              setCss("")
              setJs("")
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={srcDoc} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Source Editors</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Tabs defaultValue="html">
                <TabsList className="mb-3">
                  <TabsTrigger value="html">HTML</TabsTrigger>
                  <TabsTrigger value="css">CSS</TabsTrigger>
                  <TabsTrigger value="js">JS</TabsTrigger>
                </TabsList>
                <TabsContent value="html">
                  <Textarea
                    aria-label="HTML Code"
                    value={html}
                    onChange={(e) => setHtml(e.target.value)}
                    className="min-h-[280px] font-mono text-sm"
                  />
                </TabsContent>
                <TabsContent value="css">
                  <Textarea
                    aria-label="CSS Code"
                    value={css}
                    onChange={(e) => setCss(e.target.value)}
                    className="min-h-[280px] font-mono text-sm"
                  />
                </TabsContent>
                <TabsContent value="js">
                  <Textarea
                    aria-label="JavaScript Code"
                    value={js}
                    onChange={(e) => setJs(e.target.value)}
                    className="min-h-[280px] font-mono text-sm"
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Eye className="h-5 w-5" />
                Sandboxed Live Preview ({viewportWidth})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center pt-0">
              <iframe
                title="HTML Live Preview"
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                style={{ width: viewportWidth }}
                className="min-h-[330px] rounded-lg border bg-white"
              />
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

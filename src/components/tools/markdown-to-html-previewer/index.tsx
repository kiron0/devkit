"use client"

import { useMemo, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertMarkdownToHtml } from "@/lib/tools/data-converters"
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
import { FileText, RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_MD = `# DevKit Markdown Preview

Write **Markdown** and switch between rendered preview and clean HTML markup:

- Supports lists and inline \`code\`
- Safe sandboxed React rendering

\`\`\`ts
const ready = true
\`\`\``

export function MarkdownToHtmlPreviewer() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD)

  const htmlOutput = useMemo(() => convertMarkdownToHtml(markdown), [markdown])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Markdown to HTML Previewer"
      description="Author GitHub-flavored Markdown with side-by-side rendered preview and clean semantic HTML output"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setMarkdown(SAMPLE_MD)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setMarkdown("")}
            disabled={!markdown}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={htmlOutput} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Markdown Editor</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                placeholder="Write Markdown here..."
                className="min-h-[320px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Preview & HTML Source</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Tabs defaultValue="preview">
                <TabsList className="mb-3">
                  <TabsTrigger value="preview">Rendered Preview</TabsTrigger>
                  <TabsTrigger value="html">HTML Source</TabsTrigger>
                </TabsList>
                <TabsContent value="preview">
                  <div
                    data-testid="md-rendered-preview"
                    className="prose prose-sm dark:prose-invert border-border min-h-[260px] max-w-none rounded-md border p-4"
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {markdown}
                    </ReactMarkdown>
                  </div>
                </TabsContent>
                <TabsContent value="html" className="space-y-2">
                  <div className="flex justify-end">
                    <CopyButton text={htmlOutput} />
                  </div>
                  <CodeHighlighter language="html">
                    {htmlOutput}
                  </CodeHighlighter>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

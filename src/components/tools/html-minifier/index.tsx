"use client"

import { useCallback, useState } from "react"

import { minifyHtmlCode } from "@/lib/tools/code-optimizers"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { MinifierWorkbench } from "@/components/tools/minify-css/minifier-workbench"

const SAMPLE_HTML = `<!-- Header Banner -->
<section class="hero">
  <h1>DevKit</h1>
  <p>  Fast developer   utilities.  </p>
  <pre>  keep   spacing  </pre>
</section>`

export function HtmlMinifier() {
  const [removeComments, setRemoveComments] = useState(true)

  const run = useCallback(
    (input: string) => minifyHtmlCode(input, removeComments),
    [removeComments]
  )

  return (
    <MinifierWorkbench
      title="HTML Minifier"
      description="Strip HTML comments and collapse inter-tag whitespace while safely preserving pre, code, script, and style blocks"
      language="html"
      sample={SAMPLE_HTML}
      placeholder="Paste HTML markup to minify..."
      runMinify={run}
      extraControls={
        <div className="flex items-center gap-2">
          <Label htmlFor="mhtml-comments" className="text-sm">
            Remove Comments
          </Label>
          <Switch
            id="mhtml-comments"
            checked={removeComments}
            onCheckedChange={setRemoveComments}
          />
        </div>
      }
    />
  )
}

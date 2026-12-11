"use client"

import { useCallback, useState } from "react"

import { minifyCssCode } from "@/lib/tools/code-optimizers"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

import { MinifierWorkbench } from "./minifier-workbench"

const SAMPLE_CSS = `/* Card component */
.card {
  display: flex;
  padding: 0px 16px;
  margin: 0rem auto;
  color: #0f172a;
}`

export function MinifyCss() {
  const [shortenZeros, setShortenZeros] = useState(true)

  const run = useCallback(
    (input: string) => minifyCssCode(input, shortenZeros),
    [shortenZeros]
  )

  return (
    <MinifierWorkbench
      title="Minify CSS"
      description="Remove CSS comments, collapse whitespace, trim trailing semicolons, and shorten zero-length units"
      language="css"
      sample={SAMPLE_CSS}
      placeholder="Paste CSS to minify..."
      runMinify={run}
      extraControls={
        <div className="flex items-center gap-2">
          <Label htmlFor="mcss-zeros" className="text-sm">
            Shorten 0px → 0
          </Label>
          <Switch
            id="mcss-zeros"
            checked={shortenZeros}
            onCheckedChange={setShortenZeros}
          />
        </div>
      }
    />
  )
}

"use client"

import { useCallback, useState } from "react"

import { minifyJsonCode } from "@/lib/tools/code-optimizers"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { MinifierWorkbench } from "@/components/tools/minify-css/minifier-workbench"

const SAMPLE_JSON = `{
  "zeta": true,
  "alpha": [
    1,
    2,
    3
  ],
  "nested": {
    "b": "two",
    "a": "one"
  }
}`

export function JsonMinifier() {
  const [sortKeys, setSortKeys] = useState(false)

  const run = useCallback(
    (input: string) => minifyJsonCode(input, sortKeys),
    [sortKeys]
  )

  return (
    <MinifierWorkbench
      title="JSON Minifier"
      description="Validate JSON payloads and compress them to compact single-line strings with optional alphabetical key sorting"
      language="json"
      sample={SAMPLE_JSON}
      placeholder="Paste JSON to validate and minify..."
      runMinify={run}
      extraControls={
        <div className="flex items-center gap-2">
          <Label htmlFor="mjson-sort" className="text-sm">
            Sort Keys
          </Label>
          <Switch
            id="mjson-sort"
            checked={sortKeys}
            onCheckedChange={setSortKeys}
          />
        </div>
      }
    />
  )
}

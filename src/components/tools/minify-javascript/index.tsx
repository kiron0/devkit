"use client"

import { useCallback } from "react"

import { minifyJsCode } from "@/lib/tools/code-optimizers"
import { MinifierWorkbench } from "@/components/tools/minify-css/minifier-workbench"

const SAMPLE_JS = `// Compute discounted total
function calcTotal(price, tax) {
  const pattern = /\\d+/g;
  const msg = "total price: ";
  return msg + (price * (1 + tax));
}`

export function MinifyJavascript() {
  const run = useCallback((input: string) => minifyJsCode(input), [])

  return (
    <MinifierWorkbench
      title="Minify JavaScript"
      description="Strip comments and collapse redundant whitespace while preserving strings, template literals, and regular expressions"
      language="javascript"
      sample={SAMPLE_JS}
      placeholder="Paste JavaScript code to minify..."
      runMinify={run}
    />
  )
}

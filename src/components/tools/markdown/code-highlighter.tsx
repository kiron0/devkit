"use client"

import { useTheme } from "next-themes"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import {
  oneDark,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism"

import { cn } from "@/lib/utils"
import { useClientValue } from "@/hooks/use-client-value"

const UNSTYLED = {}

interface CodeHighlighterProps {
  children: string
  language?: string
  className?: string
}

export function CodeHighlighter({
  children,
  language = "text",
  className,
}: CodeHighlighterProps) {
  const { resolvedTheme } = useTheme()
  const hydrated = useClientValue(() => true, false)
  const themed = resolvedTheme === "light" ? oneLight : oneDark

  return (
    <div
      className={cn(
        "markdown-preview max-h-[520px] max-w-full min-w-0 overflow-auto rounded-lg border",
        className
      )}
    >
      <div className="min-w-0 p-4">
        <SyntaxHighlighter
          language={language}
          style={hydrated ? themed : UNSTYLED}
          customStyle={{
            margin: 0,
            padding: "1rem",
            fontSize: "0.875rem",
            lineHeight: "1.5",
            borderRadius: "0",
            minWidth: "100%",
          }}
          showLineNumbers={false}
          wrapLines={false}
          wrapLongLines={true}
        >
          {children}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}

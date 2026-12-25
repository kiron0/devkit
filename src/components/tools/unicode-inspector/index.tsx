"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  escapeText,
  inspectCharacters,
  stripInvisible,
  summarizeText,
  toSkeleton,
  type EscapeStyle,
} from "@/lib/tools/unicode-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { WarningList } from "@/components/tools/shared/tool-panels"

const SAMPLE = "Pаy​ now: café́ 👍🏽 ﬁle ‮exe.txt"

const ESCAPES: Array<{ id: EscapeStyle; label: string }> = [
  { id: "js", label: "JavaScript" },
  { id: "json", label: "JSON" },
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "python", label: "Python" },
  { id: "rust", label: "Rust" },
  { id: "url", label: "URL" },
]

function visible(ch: string, invisible: boolean): string {
  if (ch === " ") return "␠"
  if (ch === "\n") return "↵"
  if (ch === "\t") return "⇥"
  return invisible ? "◌" : ch
}

export function UnicodeInspector() {
  const [text, setText] = useState(SAMPLE)
  const [escape, setEscape] = useState<EscapeStyle>("js")
  const [onlyNonAscii, setOnlyNonAscii] = useState(true)

  const chars = useMemo(() => inspectCharacters(text), [text])
  const summary = useMemo(() => summarizeText(text), [text])
  const escaped = useMemo(
    () => escapeText(text, escape, escape === "url" ? false : onlyNonAscii),
    [text, escape, onlyNonAscii]
  )

  const warnings = [
    ...(summary.invisible
      ? [
          `${summary.invisible} invisible character${summary.invisible === 1 ? "" : "s"} (zero-width, format, or unusual spaces)`,
        ]
      : []),
    ...(summary.bidi
      ? [
          `${summary.bidi} bidirectional control${summary.bidi === 1 ? "" : "s"}; these can reorder displayed text (Trojan Source)`,
        ]
      : []),
    ...(summary.confusables
      ? [
          `${summary.confusables} look-alike character${summary.confusables === 1 ? "" : "s"} that resemble Latin letters`,
        ]
      : []),
    ...(summary.mixedScripts
      ? [`Mixes ${summary.scripts.join(", ")} scripts`]
      : []),
  ]

  const stats = [
    ["Code points", summary.codePoints],
    ["Graphemes", summary.graphemes],
    ["UTF-16 units", summary.utf16Units],
    ["UTF-8 bytes", summary.utf8Bytes],
  ] as const

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Unicode Inspector"
      description="Break text into code points with UTF-8 and UTF-16 bytes, categories, and scripts; catch invisible, bidirectional, and look-alike characters; compare normalization forms; and escape text"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Text</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                aria-label="Text to inspect"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[140px] font-mono"
                spellCheck={false}
              />
              <div className="grid grid-cols-4 gap-2 text-center">
                {stats.map(([label, value]) => (
                  <div key={label} className="rounded-md border p-2">
                    <div className="font-mono text-lg font-semibold tabular-nums">
                      {value}
                    </div>
                    <div className="text-muted-foreground text-xs">{label}</div>
                  </div>
                ))}
              </div>
              <WarningList items={warnings} />
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setText(stripInvisible(text))}
                  disabled={!summary.invisible && !summary.bidi}
                >
                  Remove invisible
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setText(text.normalize("NFC"))}
                >
                  Normalize NFC
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setText(toSkeleton(text))}
                  disabled={!summary.confusables}
                >
                  Replace look-alikes
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Normalization</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2 pt-0 text-sm">
                {(
                  Object.keys(summary.forms) as Array<
                    keyof typeof summary.forms
                  >
                ).map((form) => (
                  <div
                    key={form}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2"
                  >
                    <span className="font-mono">{form}</span>
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          summary.forms[form].equal ? "secondary" : "outline"
                        }
                      >
                        {summary.forms[form].equal
                          ? "unchanged"
                          : `${summary.forms[form].length} code points`}
                      </Badge>
                      <CopyButton text={text.normalize(form)} />
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-lg">Escape</CardTitle>
                  <CopyButton text={escaped} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <Tabs
                  value={escape}
                  onValueChange={(v) => setEscape(v as EscapeStyle)}
                >
                  <TabsList className="flex-wrap">
                    {ESCAPES.map((e) => (
                      <TabsTrigger key={e.id} value={e.id}>
                        {e.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                <div className="flex items-center gap-2">
                  <Switch
                    id="uni-ascii"
                    checked={onlyNonAscii}
                    onCheckedChange={setOnlyNonAscii}
                    disabled={escape === "url"}
                  />
                  <Label htmlFor="uni-ascii">Keep printable ASCII as-is</Label>
                </div>
                <code className="bg-muted block max-h-40 overflow-auto rounded-md p-3 font-mono text-xs break-all">
                  {escaped || "—"}
                </code>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">
              Characters{chars.length >= 2000 ? " (first 2,000)" : ""}
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto pt-0">
            <table className="w-full text-sm">
              <thead className="text-muted-foreground text-left text-xs">
                <tr className="border-b">
                  <th className="py-2 pr-3 font-normal">#</th>
                  <th className="py-2 pr-3 font-normal">Char</th>
                  <th className="py-2 pr-3 font-normal">Code point</th>
                  <th className="py-2 pr-3 font-normal">Category</th>
                  <th className="py-2 pr-3 font-normal">Script</th>
                  <th className="py-2 pr-3 font-normal">UTF-8</th>
                  <th className="py-2 pr-3 font-normal">UTF-16</th>
                  <th className="py-2 font-normal">Notes</th>
                </tr>
              </thead>
              <tbody>
                {chars.map((c) => (
                  <tr
                    key={c.index}
                    className={`border-b last:border-b-0 ${c.invisible || c.bidi ? "bg-amber-500/10" : c.confusableWith ? "bg-rose-500/10" : ""}`}
                  >
                    <td className="text-muted-foreground py-1.5 pr-3 font-mono text-xs">
                      {c.index}
                    </td>
                    <td className="py-1.5 pr-3 text-lg">
                      {visible(c.char, c.invisible || c.bidi)}
                    </td>
                    <td className="py-1.5 pr-3 font-mono text-xs">{c.hex}</td>
                    <td className="py-1.5 pr-3 text-xs" title={c.categoryName}>
                      <span className="font-mono">{c.category}</span>{" "}
                      <span className="text-muted-foreground">
                        {c.categoryName}
                      </span>
                    </td>
                    <td className="py-1.5 pr-3 text-xs">{c.script}</td>
                    <td className="py-1.5 pr-3 font-mono text-xs">{c.utf8}</td>
                    <td className="py-1.5 pr-3 font-mono text-xs">{c.utf16}</td>
                    <td className="py-1.5 text-xs">
                      {c.name && <span className="mr-2">{c.name}</span>}
                      {c.bidi && (
                        <Badge variant="destructive" className="mr-1">
                          bidi
                        </Badge>
                      )}
                      {c.confusableWith && (
                        <Badge variant="outline">
                          looks like {c.confusableWith}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

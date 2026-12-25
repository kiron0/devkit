"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  flattenRedirects,
  parseRedirects,
  REDIRECT_TARGETS,
  renderRedirects,
  type RedirectTarget,
} from "@/lib/tools/redirects"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import {
  CodeOutputCard,
  ErrorNote,
  SelectField,
  WarningList,
} from "@/components/tools/shared/tool-panels"

const SAMPLE = `/about-us.html      /about
/old-blog/*         /blog 302
/pricing-2025       /pricing-2026
/pricing-2026       /pricing
/product?id=42      /products/desk-lamp`

const STATUSES = [
  { id: "301", label: "301 permanent" },
  { id: "302", label: "302 temporary" },
  { id: "307", label: "307 temporary, keeps method" },
  { id: "308", label: "308 permanent, keeps method" },
]

export function RedirectGenerator() {
  const [input, setInput] = useState(SAMPLE)
  const [target, setTarget] = useState<RedirectTarget>("nginx")
  const [status, setStatus] = useState("301")
  const [flatten, setFlatten] = useState(true)
  const [siteUrl, setSiteUrl] = useState("https://example.com")

  const plan = useMemo(
    () => parseRedirects(input, Number(status)),
    [input, status]
  )
  const active = REDIRECT_TARGETS.find(({ id }) => id === target)!
  const rules = flatten ? flattenRedirects(plan.rules) : plan.rules
  const output = rules.length ? renderRedirects(rules, target, siteUrl) : ""
  const hasChains = plan.warnings.some((warning) => warning.includes("hops"))

  return (
    <ToolLayout
      title="Redirect Generator"
      description="Turn a list of old and new URLs into redirect rules for Nginx, Apache, Netlify, Vercel, Next.js or Cloudflare, and catch loops, chains and duplicates"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                Redirects
                <Badge variant="secondary">{plan.rules.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-1.5">
                <Label htmlFor="redirect-list">
                  Old path, new path and an optional status, one per line
                </Label>
                <Textarea
                  id="redirect-list"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="/old-page /new-page 301"
                  className="min-h-[220px] font-mono text-xs"
                  spellCheck={false}
                />
                <p className="text-muted-foreground text-xs">
                  Commas, tabs and arrows also work, so you can paste two
                  spreadsheet columns. End a path with * to match everything
                  below it.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SelectField
                  id="redirect-target"
                  label="Platform"
                  value={target}
                  options={REDIRECT_TARGETS}
                  onChange={setTarget}
                />
                <SelectField
                  id="redirect-status"
                  label="Default status"
                  value={status}
                  options={STATUSES}
                  onChange={setStatus}
                />
                {target === "cloudflare" && (
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="redirect-site">Site URL</Label>
                    <Input
                      id="redirect-site"
                      type="url"
                      value={siteUrl}
                      onChange={(e) => setSiteUrl(e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="redirect-flatten"
                  checked={flatten}
                  onCheckedChange={setFlatten}
                />
                <Label htmlFor="redirect-flatten">
                  Point chains at their final page
                </Label>
              </div>
              {plan.errors.length > 0 && (
                <ErrorNote>
                  <ul className="space-y-1">
                    {plan.errors.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                </ErrorNote>
              )}
              <WarningList items={plan.warnings} />
              {flatten && hasChains && (
                <p className="text-muted-foreground text-xs">
                  Chains are already shortened in the output.
                </p>
              )}
            </CardContent>
          </Card>

          <CodeOutputCard
            title={active.file}
            code={output}
            language={active.language}
            filename={active.file}
            empty="Add at least one redirect"
            minHeightClass="min-h-[360px]"
          />
        </div>

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "VALIDATION", "EXPORT"])}
        />
      </div>
    </ToolLayout>
  )
}

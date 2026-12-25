"use client"

import * as React from "react"
import { Route } from "next"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/common"
import { ArrowUpRight } from "@/components/icons"

type WorkbenchTab = "regex" | "json" | "jwt"

const SAMPLE_REGEX_PATTERN = "([a-z0-9_.-]+)@([a-z0-9.-]+\\.[a-z]{2,})"
const SAMPLE_REGEX_TEXT =
  "webhook.delivery: billing@acme-cloud.io\nfallback.owner:   ops-oncall@devkit.local"

const SAMPLE_JSON_RAW =
  '{"service":"webhook-relay","timeoutMs":2400,"retries":3,"localOnly":true,"routes":["/v1/events","/v1/health"]}'

const SAMPLE_JWT = {
  header: { alg: "HS256", typ: "JWT" },
  payload: {
    sub: "usr_01J9K4M2P8",
    scope: "tools:read tools:run",
    workspace: "local-bench",
    iat: 1796985600,
  },
}

export function HeroWorkbenchPreview() {
  const [tab, setTab] = React.useState<WorkbenchTab>("regex")
  const [pattern, setPattern] = React.useState(SAMPLE_REGEX_PATTERN)
  const [prettyJson, setPrettyJson] = React.useState(true)

  const regexMatches = React.useMemo(() => {
    if (!pattern)
      return {
        segments: [{ text: SAMPLE_REGEX_TEXT, match: false }],
        count: 0,
        error: null as string | null,
      }
    try {
      const re = new RegExp(pattern, "gi")
      const segments: Array<{ text: string; match: boolean }> = []
      let lastIndex = 0
      let count = 0
      let m: RegExpExecArray | null
      while ((m = re.exec(SAMPLE_REGEX_TEXT)) !== null) {
        if (m[0].length === 0) {
          re.lastIndex++
          continue
        }
        if (m.index > lastIndex) {
          segments.push({
            text: SAMPLE_REGEX_TEXT.slice(lastIndex, m.index),
            match: false,
          })
        }
        segments.push({ text: m[0], match: true })
        lastIndex = m.index + m[0].length
        count++
      }
      if (lastIndex < SAMPLE_REGEX_TEXT.length) {
        segments.push({
          text: SAMPLE_REGEX_TEXT.slice(lastIndex),
          match: false,
        })
      }
      return { segments, count, error: null as string | null }
    } catch (err) {
      return {
        segments: [{ text: SAMPLE_REGEX_TEXT, match: false }],
        count: 0,
        error: err instanceof Error ? err.message : "Invalid pattern",
      }
    }
  }, [pattern])

  const formattedJson = React.useMemo(() => {
    const parsed = JSON.parse(SAMPLE_JSON_RAW)
    return prettyJson ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed)
  }, [prettyJson])

  const tabHref: Record<WorkbenchTab, string> = {
    regex: "/tools/regex-tester",
    json: "/tools/json-formatter",
    jwt: "/tools/jwt-decoder",
  }

  return (
    <div className="border-border bg-card text-card-foreground rounded-t-[16px] border border-b-0 shadow-[0_-8px_32px_rgba(0,0,0,0.08)] dark:shadow-none">
      <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="hidden items-center gap-1.5 sm:flex"
            aria-hidden="true"
          >
            <span className="bg-foreground/15 size-2.5 rounded-full" />
            <span className="bg-foreground/15 size-2.5 rounded-full" />
            <span className="bg-foreground/15 size-2.5 rounded-full" />
          </div>

          <div
            className="bg-secondary/80 border-border inline-flex items-center gap-0.5 rounded-[8px] border p-0.5"
            role="tablist"
            aria-label="Workbench preview"
          >
            {(
              [
                { id: "regex", label: "Regex Tester", short: "Regex" },
                { id: "json", label: "JSON Formatter", short: "JSON" },
                { id: "jwt", label: "JWT Inspector", short: "JWT" },
              ] as const
            ).map((item) => (
              <Button
                variant="bare"
                size="bare"
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  "h-7 cursor-pointer rounded-[6px] px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150",
                  tab === item.id
                    ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="sm:hidden">{item.short}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-subtle-foreground hidden items-center gap-1.5 font-mono text-[0.6875rem] md:inline-flex">
            <Kbd>⌘K</Kbd>
            <span>switch</span>
          </span>
          <Link
            href={tabHref[tab] as Route}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 font-mono text-xs transition-colors duration-150"
          >
            <span>Open tool</span>
            <ArrowUpRight className="size-3.5 stroke-[1.5]" />
          </Link>
        </div>
      </div>

      {tab === "regex" && (
        <div className="border-border grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="hero-regex-pattern"
                className="text-subtle-foreground font-mono text-xs"
              >
                Pattern
              </label>
              <span className="text-subtle-foreground font-mono text-xs tabular-nums">
                flags: gi
              </span>
            </div>
            <Input
              id="hero-regex-pattern"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              className="border-border bg-secondary/50 text-foreground focus-visible:border-brand h-9 font-mono text-xs sm:text-[0.8125rem]"
            />
            <div className="text-subtle-foreground flex items-center justify-between font-mono text-xs tabular-nums">
              <span>
                {regexMatches.error ? (
                  <span className="text-destructive">{regexMatches.error}</span>
                ) : (
                  <>
                    <span className="text-brand font-medium">
                      {regexMatches.count}
                    </span>{" "}
                    {regexMatches.count === 1 ? "match" : "matches"}
                  </>
                )}
              </span>
              <span>client-side</span>
            </div>
          </div>

          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-subtle-foreground font-mono text-xs">
                Matched output
              </span>
              <span className="text-positive font-mono text-xs">Ready</span>
            </div>
            <pre className="border-border bg-secondary/40 text-foreground overflow-x-auto rounded-[8px] border p-3 font-mono text-xs leading-relaxed sm:text-[0.8125rem]">
              {regexMatches.segments.map((seg, i) =>
                seg.match ? (
                  <mark
                    key={i}
                    className="bg-brand/20 text-foreground border-brand/40 rounded-[3px] border px-0.5"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </pre>
          </div>
        </div>
      )}

      {tab === "json" && (
        <div className="border-border grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-subtle-foreground font-mono text-xs">
                Input payload
              </span>
              <span className="text-positive font-mono text-xs">
                Valid JSON
              </span>
            </div>
            <pre className="border-border bg-secondary/50 text-muted-foreground overflow-x-auto rounded-[8px] border p-3 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap">
              {SAMPLE_JSON_RAW}
            </pre>
            <div className="flex items-center gap-2">
              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => setPrettyJson(true)}
                className={cn(
                  "border-border h-7 cursor-pointer rounded-[6px] border px-2.5 font-mono text-xs transition-colors duration-150",
                  prettyJson
                    ? "bg-secondary text-foreground"
                    : "text-subtle-foreground hover:text-foreground"
                )}
              >
                2-space indent
              </Button>
              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => setPrettyJson(false)}
                className={cn(
                  "border-border h-7 cursor-pointer rounded-[6px] border px-2.5 font-mono text-xs transition-colors duration-150",
                  !prettyJson
                    ? "bg-secondary text-foreground"
                    : "text-subtle-foreground hover:text-foreground"
                )}
              >
                Minify
              </Button>
            </div>
          </div>

          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-subtle-foreground font-mono text-xs">
                Formatted
              </span>
              <span className="text-subtle-foreground font-mono text-xs tabular-nums">
                {formattedJson.length} chars
              </span>
            </div>
            <pre className="border-border bg-secondary/40 text-foreground max-h-[144px] overflow-auto rounded-[8px] border p-3 font-mono text-xs leading-relaxed">
              {formattedJson}
            </pre>
          </div>
        </div>
      )}

      {tab === "jwt" && (
        <div className="border-border grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-subtle-foreground font-mono text-xs">
                Header
              </span>
              <span className="text-brand font-mono text-xs">HS256</span>
            </div>
            <pre className="border-border bg-secondary/50 text-foreground overflow-auto rounded-[8px] border p-3 font-mono text-xs leading-relaxed">
              {JSON.stringify(SAMPLE_JWT.header, null, 2)}
            </pre>
          </div>
          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-subtle-foreground font-mono text-xs">
                Payload claims
              </span>
              <span className="text-positive font-mono text-xs">
                Decoded locally
              </span>
            </div>
            <pre className="border-border bg-secondary/40 text-foreground overflow-auto rounded-[8px] border p-3 font-mono text-xs leading-relaxed">
              {JSON.stringify(SAMPLE_JWT.payload, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}

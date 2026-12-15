"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeEmailHeaders } from "@/lib/tools/email-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"
import { EmptyOutput, WarningList } from "@/components/tools/shared/tool-panels"

const SAMPLE = `Delivered-To: ana@example.com
Received: from mx.example.net (mx.example.net [192.0.2.10])
        by inbox.example.com with ESMTPS id 7f3a91; Mon, 14 Dec 2026 10:01:42 +0000
Received: from relay.sender.io (relay.sender.io [198.51.100.7])
        by mx.example.net with ESMTP id 55ac0; Mon, 14 Dec 2026 10:00:11 +0000 (UTC)
Received: from app-7.internal (app-7.internal [10.0.4.7])
        by relay.sender.io with ESMTPSA id 0a1b2; Mon, 14 Dec 2026 10:00:09 +0000
Authentication-Results: inbox.example.com;
       spf=pass (domain of bounce@mail.shop.example designates 198.51.100.7 as permitted sender) smtp.mailfrom=bounce@mail.shop.example;
       dkim=pass header.i=@shop.example header.s=s1 header.b=AbC12;
       dmarc=pass (p=QUARANTINE) header.from=shop.example
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=shop.example; s=s1; h=from:to:subject:date; bh=abc=; b=def=
Return-Path: <bounce@mail.shop.example>
From: Shop <orders@shop.example>
To: ana@example.com
Subject: Your order has shipped
Date: Mon, 14 Dec 2026 10:00:08 +0000
Message-ID: <a1b2c3@shop.example>
X-Mailer: ShopMailer 4.2`

function formatDuration(s: number | null): string {
  if (s === null) return "—"
  const sign = s < 0 ? "-" : ""
  const abs = Math.abs(s)
  if (abs < 60) return `${sign}${abs}s`
  if (abs < 3600) return `${sign}${Math.floor(abs / 60)}m ${abs % 60}s`
  return `${sign}${Math.floor(abs / 3600)}h ${Math.floor((abs % 3600) / 60)}m`
}

const RESULT_STYLE: Record<string, string> = {
  pass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  fail: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
  softfail:
    "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
}

export function EmailHeaderAnalyzer() {
  const [input, setInput] = useState(SAMPLE)
  const a = useMemo(
    () => (input.trim() ? analyzeEmailHeaders(input) : null),
    [input]
  )
  const maxDelay = a
    ? Math.max(1, ...a.hops.map((h) => Math.abs(h.delaySeconds ?? 0)))
    : 1

  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])

  return (
    <ToolLayout
      title="Email Header Analyzer"
      description="Paste raw email headers to trace every relay hop with delays, read SPF, DKIM, and DMARC results, and spot Reply-To and Return-Path mismatches common in phishing"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Raw headers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            <Textarea
              aria-label="Raw email headers"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[200px] font-mono text-xs"
              spellCheck={false}
            />
            <p className="text-muted-foreground text-xs">
              Gmail: Show original. Outlook: View message source. Apple Mail:
              View, Message, All Headers.
            </p>
          </CardContent>
        </Card>

        {!a ? (
          <EmptyOutput>Paste headers to analyze them</EmptyOutput>
        ) : (
          <>
            <WarningList items={a.warnings} />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="min-w-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Message</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <dl className="text-sm">
                    {a.summary.map((s) => (
                      <div
                        key={s.label}
                        className="grid grid-cols-[100px_1fr] gap-3 border-b py-1.5 last:border-b-0"
                      >
                        <dt className="text-muted-foreground">{s.label}</dt>
                        <dd className="min-w-0 break-words">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Authentication</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  {a.auth.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                      No Authentication-Results header found.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {a.auth.map((r, i) => (
                        <li
                          key={`${i}-${r.method}`}
                          className="flex flex-wrap items-start gap-2 text-sm"
                        >
                          <span className="w-14 font-mono font-medium uppercase">
                            {r.method}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-xs font-medium ${RESULT_STYLE[r.result] ?? "border-border"}`}
                          >
                            {r.result}
                          </span>
                          <span className="text-muted-foreground min-w-0 flex-1 font-mono text-xs break-all">
                            {r.detail}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {a.dkim.map((d, i) => (
                    <div key={i} className="text-muted-foreground text-xs">
                      DKIM signature: d=
                      <code className="text-foreground font-mono">
                        {d.domain}
                      </code>{" "}
                      s=
                      <code className="text-foreground font-mono">
                        {d.selector}
                      </code>{" "}
                      ({d.algorithm})
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Delivery path</CardTitle>
                  <Badge variant="outline">
                    {a.hops.length} hops · total{" "}
                    {formatDuration(a.totalSeconds)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {a.hops.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No Received headers found.
                  </p>
                ) : (
                  <ol className="space-y-3">
                    {a.hops.map((h) => (
                      <li
                        key={h.index}
                        className="grid gap-2 rounded-md border p-3 text-sm sm:grid-cols-[40px_1fr_120px]"
                      >
                        <span className="text-muted-foreground font-mono">
                          #{h.index}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <div className="break-all">
                            <span className="text-muted-foreground">from </span>
                            <span className="font-mono text-xs">
                              {h.from ?? "unknown"}
                            </span>
                          </div>
                          <div className="break-all">
                            <span className="text-muted-foreground">by </span>
                            <span className="font-mono text-xs">
                              {h.by ?? "unknown"}
                            </span>
                            {h.with && (
                              <span className="text-muted-foreground">
                                {" "}
                                with {h.with}
                              </span>
                            )}
                          </div>
                          <div className="text-muted-foreground text-xs">
                            {h.date
                              ? h.date
                                  .toISOString()
                                  .replace("T", " ")
                                  .replace(/\.000Z$/, " UTC")
                              : "no date"}
                          </div>
                        </div>
                        <div className="space-y-1 sm:text-right">
                          <span className="font-mono text-xs">
                            {h.index === 1
                              ? "start"
                              : `+${formatDuration(h.delaySeconds)}`}
                          </span>
                          <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                            <div
                              className={`h-full ${(h.delaySeconds ?? 0) > 300 ? "bg-red-500" : (h.delaySeconds ?? 0) > 60 ? "bg-amber-500" : "bg-emerald-500"}`}
                              style={{
                                width: `${(Math.abs(h.delaySeconds ?? 0) / maxDelay) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </CardContent>
            </Card>
            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">
                  All headers ({a.headers.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="max-h-80 overflow-auto pt-0">
                <dl className="text-xs">
                  {a.headers.map((h, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-[minmax(0,200px)_1fr] gap-3 border-b py-1 last:border-b-0"
                    >
                      <dt className="font-mono font-medium break-all">
                        {h.name}
                      </dt>
                      <dd className="text-muted-foreground font-mono break-all">
                        {h.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </>
        )}
        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

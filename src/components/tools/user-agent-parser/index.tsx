"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parseUserAgent } from "@/lib/tools/debug-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Cpu, RotateCcw } from "@/components/icons"

const SAMPLES = [
  {
    label: "Chrome macOS",
    ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  },
  {
    label: "Safari iPhone",
    ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  },
  {
    label: "Firefox Linux",
    ua: "Mozilla/5.0 (X11; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0",
  },
  {
    label: "Googlebot",
    ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  },
]

export function UserAgentParser() {
  const [ua, setUa] = useState(SAMPLES[0].ua)

  const parsed = useMemo(() => parseUserAgent(ua), [ua])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="User-Agent Parser"
      description="Decode HTTP User-Agent headers into browser, rendering engine, operating system, CPU architecture, and bot classifications"
    >
      <div className="space-y-6">
        <ToolControls>
          {SAMPLES.map((s) => (
            <Button
              key={s.label}
              size="sm"
              variant="outline"
              onClick={() => setUa(s.ua)}
            >
              {s.label}
            </Button>
          ))}
          {typeof navigator !== "undefined" && navigator.userAgent && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setUa(navigator.userAgent)}
            >
              My Browser UA
            </Button>
          )}
          <Button variant="outline" onClick={() => setUa("")} disabled={!ua}>
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Cpu className="h-5 w-5" />
                User-Agent String
              </CardTitle>
              <CopyButton text={JSON.stringify(parsed, null, 2)} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              aria-label="User-Agent Input"
              value={ua}
              onChange={(e) => setUa(e.target.value)}
              placeholder="Paste User-Agent string..."
              className="min-h-[92px] font-mono text-sm"
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              label: "Browser",
              value: parsed.browserName,
              testId: "ua-browser",
            },
            {
              label: "Version",
              value: parsed.browserVersion,
              testId: "ua-bver",
            },
            { label: "Engine", value: parsed.engine, testId: "ua-engine" },
            {
              label: "OS",
              value:
                `${parsed.osName} ${parsed.osVersion !== "-" ? parsed.osVersion : ""}`.trim(),
              testId: "ua-os",
            },
            { label: "Device", value: parsed.deviceType, testId: "ua-device" },
            { label: "Arch", value: parsed.cpuArch, testId: "ua-arch" },
          ].map((card) => (
            <Card key={card.label}>
              <CardContent className="p-4">
                <div className="text-muted-foreground text-xs">
                  {card.label}
                </div>
                <div
                  data-testid={card.testId}
                  className="mt-1 truncate font-mono text-sm font-semibold"
                >
                  {card.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-2">
          <Badge variant={parsed.isBot ? "destructive" : "secondary"}>
            {parsed.isBot
              ? "Automated Crawler / Bot"
              : "Interactive User Browser"}
          </Badge>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

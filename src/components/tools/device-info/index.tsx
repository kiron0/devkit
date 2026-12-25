"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  collectDeviceSnapshot,
  SERVER_DEVICE_SNAPSHOT,
  type DeviceSnapshot,
} from "@/lib/tools/debug-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { MonitorSmartphone, RefreshCw } from "@/components/icons"

export function DeviceInfo() {
  const [snap, setSnap] = useState<DeviceSnapshot>(SERVER_DEVICE_SNAPSHOT)

  useEffect(() => {
    const refresh = () => setSnap(collectDeviceSnapshot())
    refresh()
    window.addEventListener("resize", refresh)
    return () => window.removeEventListener("resize", refresh)
  }, [])

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])
  const snapshotJson = JSON.stringify(snap, null, 2)

  return (
    <ToolLayout
      title="Device Info"
      description="Inspect live browser viewport, screen resolution, pixel density (DPR), hardware concurrency, locale, and capabilities offline"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button onClick={() => setSnap(collectDeviceSnapshot())}>
            <RefreshCw className="h-4 w-4" />
            Refresh Snapshot
          </Button>
          <CopyButton text={snapshotJson} />
        </ToolControls>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            {
              label: "Viewport",
              value: `${snap.viewportWidth} × ${snap.viewportHeight}`,
              testId: "di-viewport",
            },
            {
              label: "Screen",
              value: `${snap.screenWidth} × ${snap.screenHeight}`,
              testId: "di-screen",
            },
            {
              label: "Pixel Ratio",
              value: `${snap.devicePixelRatio}x`,
              testId: "di-dpr",
            },
            {
              label: "CPU Threads",
              value: snap.hardwareConcurrency
                ? String(snap.hardwareConcurrency)
                : "Hidden",
              testId: "di-cores",
            },
          ].map((m) => (
            <Card key={m.label}>
              <CardContent className="p-4">
                <div className="text-muted-foreground text-xs">{m.label}</div>
                <div
                  data-testid={m.testId}
                  className="mt-1 font-mono text-xl font-semibold"
                >
                  {m.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MonitorSmartphone className="h-5 w-5" />
                Environment &amp; Locale
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0 text-sm">
              {[
                { label: "Platform", value: snap.platform },
                { label: "Language", value: snap.language },
                { label: "Timezone", value: snap.timezone },
                { label: "Color Depth", value: `${snap.colorDepth}-bit` },
                { label: "Touch Points", value: String(snap.maxTouchPoints) },
                {
                  label: "Device Memory",
                  value: snap.deviceMemoryGb
                    ? `${snap.deviceMemoryGb} GB`
                    : "Not exposed",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 rounded border px-3 py-2"
                >
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="font-mono font-medium">{row.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Capabilities &amp; Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="flex flex-wrap gap-2">
                <Badge variant={snap.online ? "secondary" : "destructive"}>
                  Network: {snap.online ? "Online" : "Offline"}
                </Badge>
                <Badge variant={snap.cookiesEnabled ? "secondary" : "outline"}>
                  Cookies: {snap.cookiesEnabled ? "Enabled" : "Disabled"}
                </Badge>
                <Badge variant={snap.prefersDark ? "secondary" : "outline"}>
                  Color Scheme: {snap.prefersDark ? "Dark" : "Light"}
                </Badge>
                <Badge variant="outline">
                  Reduced Motion: {snap.reducedMotion ? "Yes" : "No"}
                </Badge>
                <Badge variant={snap.webglSupported ? "secondary" : "outline"}>
                  WebGL: {snap.webglSupported ? "Supported" : "Unavailable"}
                </Badge>
              </div>
              <div className="bg-muted/40 text-muted-foreground rounded-lg border p-3 font-mono text-xs break-all">
                {snap.userAgent || "(no user-agent exposed)"}
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

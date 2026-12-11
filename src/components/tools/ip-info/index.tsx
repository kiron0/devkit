"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeIpAddress } from "@/lib/tools/debug-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Globe, RotateCcw } from "@/components/icons"

const PRESETS = [
  "192.168.1.42/24",
  "10.0.12.5/16",
  "8.8.8.8/32",
  "2001:4860:4860::8888",
]

export function IpInfo() {
  const [ipInput, setIpInput] = useState("192.168.1.42/24")

  const info = useMemo(() => analyzeIpAddress(ipInput), [ipInput])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="IP Info"
      description="Analyze IPv4/IPv6 addresses, RFC 1918 / CGNAT scopes, binary & hex notation, reverse DNS PTR records, and CIDR subnet masks offline"
    >
      <div className="space-y-6">
        <ToolControls>
          {PRESETS.map((p) => (
            <Button
              key={p}
              size="sm"
              variant={ipInput === p ? "secondary" : "outline"}
              className="font-mono text-xs"
              onClick={() => setIpInput(p)}
            >
              {p}
            </Button>
          ))}
          <Button
            variant="outline"
            onClick={() => setIpInput("")}
            disabled={!ipInput}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Globe className="h-5 w-5" />
                IP / CIDR Inspector
              </CardTitle>
              <Badge variant={info.valid ? "secondary" : "destructive"}>
                {info.valid
                  ? `IPv${info.version} · ${info.scope}`
                  : "Invalid Address"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-1.5">
              <Label htmlFor="ip-addr-input">IPv4, CIDR, or IPv6 Address</Label>
              <div className="flex gap-2">
                <Input
                  id="ip-addr-input"
                  value={ipInput}
                  onChange={(e) => setIpInput(e.target.value)}
                  placeholder="192.168.1.1/24 or 2001:db8::1"
                  className="font-mono text-sm"
                />
                <CopyButton text={info.expandedOrCanonical} />
              </div>
            </div>

            {info.valid ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="bg-muted/40 space-y-2 rounded-lg border p-3 text-sm">
                  {[
                    { label: "Canonical", value: info.expandedOrCanonical },
                    { label: "Hex", value: info.hex || "-" },
                    { label: "Integer", value: info.decimal || "-" },
                    { label: "Binary", value: info.binary || "(128-bit IPv6)" },
                    { label: "Reverse PTR", value: info.ptrRecord || "-" },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between gap-3">
                      <span className="text-muted-foreground shrink-0">
                        {r.label}
                      </span>
                      <span className="truncate font-mono">{r.value}</span>
                    </div>
                  ))}
                </div>

                {info.subnet ? (
                  <div className="bg-muted/40 space-y-2 rounded-lg border p-3 text-sm">
                    {[
                      { label: "Network", value: info.subnet.network },
                      { label: "Broadcast", value: info.subnet.broadcast },
                      { label: "Subnet Mask", value: info.subnet.netmask },
                      {
                        label: "Usable Host Range",
                        value: `${info.subnet.firstHost} - ${info.subnet.lastHost}`,
                      },
                      {
                        label: "Usable Hosts",
                        value: info.subnet.usableHosts.toLocaleString(),
                      },
                    ].map((r) => (
                      <div key={r.label} className="flex justify-between gap-3">
                        <span className="text-muted-foreground shrink-0">
                          {r.label}
                        </span>
                        <span className="font-mono font-medium">{r.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-muted-foreground flex items-center justify-center rounded-lg border border-dashed p-4 text-sm">
                    IPv6 /{info.prefix} expanded notation:{" "}
                    {info.expandedOrCanonical}
                  </div>
                )}
              </div>
            ) : (
              <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                {info.error}
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

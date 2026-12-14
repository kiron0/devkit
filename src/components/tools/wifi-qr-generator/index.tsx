"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildWifiPayload,
  validateWifiConfig,
  type WifiSecurity,
} from "@/lib/tools/web-generators"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Eye, EyeOff } from "@/components/icons"
import { QrPreview, WarningList } from "@/components/tools/shared/tool-panels"

export function WifiQrGenerator() {
  const [ssid, setSsid] = useState("Studio Guest")
  const [password, setPassword] = useState("")
  const [security, setSecurity] = useState<WifiSecurity>("WPA")
  const [hidden, setHidden] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const payload = buildWifiPayload({ ssid, password, security, hidden })
  const issues = useMemo(
    () => validateWifiConfig({ ssid, password, security, hidden }),
    [ssid, password, security, hidden]
  )

  const features = getCommonFeatures(["REAL_TIME", "EXPORT", "PRIVACY"])

  return (
    <ToolLayout
      title="WiFi QR Code Generator"
      description="Create a QR code that joins a WiFi network when scanned by iOS or Android cameras, with correct WIFI: escaping and WPA/WEP key checks"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Network</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-1.5">
                <Label htmlFor="wifi-ssid">Network name (SSID)</Label>
                <Input
                  id="wifi-ssid"
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  autoComplete="off"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr]">
                <div className="space-y-1.5">
                  <Label htmlFor="wifi-sec">Security</Label>
                  <Select
                    value={security}
                    onValueChange={(v) => setSecurity(v as WifiSecurity)}
                  >
                    <SelectTrigger id="wifi-sec">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WPA">WPA / WPA2 / WPA3</SelectItem>
                      <SelectItem value="WEP">WEP</SelectItem>
                      <SelectItem value="nopass">None (open)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="wifi-pass">Password</Label>
                  <div className="flex gap-2">
                    <Input
                      id="wifi-pass"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={security === "nopass"}
                      autoComplete="off"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      disabled={security === "nopass"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="wifi-hidden"
                  checked={hidden}
                  onCheckedChange={setHidden}
                />
                <Label htmlFor="wifi-hidden">Hidden network</Label>
              </div>
              <WarningList items={issues} />
              <div className="space-y-1.5 border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label>Encoded payload</Label>
                  <CopyButton text={payload} />
                </div>
                <code className="bg-muted block rounded-md p-3 font-mono text-xs break-all">
                  {showPassword || security === "nopass"
                    ? payload
                    : payload.replace(/P:(?:\\.|[^;])*;/, "P:••••••;")}
                </code>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Scan to join</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-3 pt-0">
              <QrPreview
                data={payload}
                size={240}
                filename={`wifi-${ssid || "network"}`}
                label={`QR code to join ${ssid}`}
              />
              <div className="text-center text-sm">
                <div className="font-medium break-all">{ssid || "—"}</div>
                <div className="text-muted-foreground">
                  {security === "nopass"
                    ? "Open network"
                    : `${security === "WPA" ? "WPA" : "WEP"} secured`}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

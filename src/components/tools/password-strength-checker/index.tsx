"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  analyzePasswordStrength,
  generateStrongPassword,
} from "@/lib/tools/security-tools"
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
import {
  AlertTriangle,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
} from "@/components/icons"

export function PasswordStrengthChecker() {
  const [password, setPassword] = useState("DevKit#2026!Rocket")
  const [visible, setVisible] = useState(true)

  const analysis = useMemo(() => analyzePasswordStrength(password), [password])

  const barColor =
    analysis.score >= 85
      ? "bg-emerald-500"
      : analysis.score >= 65
        ? "bg-teal-500"
        : analysis.score >= 45
          ? "bg-amber-500"
          : "bg-red-500"

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Password Strength Checker"
      description="Inspect Shannon pool entropy, detect predictable keyboard or dictionary patterns, and estimate brute-force crack times locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            variant="outline"
            onClick={() => setPassword(generateStrongPassword(20))}
          >
            <RefreshCw className="h-4 w-4" />
            Generate Strong Password
          </Button>
          <CopyButton text={password} />
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5" />
                Password Analysis
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{analysis.entropyBits} bits</Badge>
                <Badge
                  variant={analysis.score >= 65 ? "secondary" : "destructive"}
                >
                  {analysis.label} ({analysis.score}/100)
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-2">
              <Label htmlFor="pw-strength-input">Password to Evaluate</Label>
              <div className="flex gap-2">
                <Input
                  id="pw-strength-input"
                  type={visible ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Type or generate a password..."
                  className="font-mono text-base"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible((v) => !v)}
                >
                  {visible ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="bg-muted h-2.5 w-full overflow-hidden rounded-full">
                <div
                  className={`h-full transition-all ${barColor}`}
                  style={{ width: `${analysis.score}%` }}
                />
              </div>
              <div className="text-muted-foreground flex justify-between text-xs">
                <span>Length: {analysis.length} chars</span>
                <span>Charset pool: {analysis.poolSize} symbols</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { label: "Lowercase (a-z)", ok: analysis.criteria.hasLower },
                { label: "Uppercase (A-Z)", ok: analysis.criteria.hasUpper },
                { label: "Digits (0-9)", ok: analysis.criteria.hasDigit },
                { label: "Symbols (!@#)", ok: analysis.criteria.hasSymbol },
                { label: "12+ Characters", ok: analysis.criteria.minLength12 },
                {
                  label: "No Weak Patterns",
                  ok: analysis.criteria.noCommonPattern,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-md border px-3 py-2 text-xs"
                >
                  <Check
                    className={`h-3.5 w-3.5 ${
                      item.ok
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground/40"
                    }`}
                  />
                  <span
                    className={
                      item.ok ? "font-medium" : "text-muted-foreground"
                    }
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Estimated Crack Resistance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {analysis.crackTimes.map((row) => (
                <div
                  key={row.profile}
                  className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                >
                  <span className="text-muted-foreground">{row.profile}</span>
                  <span className="font-mono font-medium">{row.estimate}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Warnings & Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0 text-sm">
              {analysis.warnings.map((w) => (
                <div
                  key={w}
                  className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-2.5 text-amber-800 dark:text-amber-300"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{w}</span>
                </div>
              ))}
              {analysis.suggestions.map((s) => (
                <div
                  key={s}
                  className="bg-muted/40 text-muted-foreground rounded-md border p-2.5"
                >
                  {s}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

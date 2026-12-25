"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  bumpSemver,
  compareSemver,
  isValidSemverRange,
  parseSemver,
  satisfiesSemverRange,
  type SemverBumpType,
} from "@/lib/tools/dev-tools-part2"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Tags } from "@/components/icons"

const BUMPS: Array<{ type: SemverBumpType; label: string }> = [
  { type: "patch", label: "+Patch" },
  { type: "minor", label: "+Minor" },
  { type: "major", label: "+Major" },
  { type: "prepatch", label: "+Prepatch" },
  { type: "preminor", label: "+Preminor" },
  { type: "premajor", label: "+Premajor" },
  { type: "prerelease", label: "+Prerelease" },
]

export function SemverCalculator() {
  const [version, setVersion] = useState("2.4.1-beta.1")
  const [preid, setPreid] = useState("beta")
  const [range, setRange] = useState("^2.0.0 || >=1.9.0 <2.0.0")
  const [includePrerelease, setIncludePrerelease] = useState(false)
  const rangeValid = isValidSemverRange(range)
  const [compareWith, setCompareWith] = useState("2.4.0")

  const parsed = useMemo(() => parseSemver(version), [version])
  const rangeOk = useMemo(
    () =>
      parsed
        ? satisfiesSemverRange(parsed.formatted, range, { includePrerelease })
        : false,
    [parsed, range, includePrerelease]
  )

  const cmp = useMemo(() => {
    try {
      const c = compareSemver(version, compareWith)
      return c > 0 ? "Greater than" : c < 0 ? "Less than" : "Equal to"
    } catch {
      return "Invalid comparison version"
    }
  }, [version, compareWith])

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Semver Calculator"
      description="Parse SemVer 2.0.0 strings, bump major/minor/patch/prerelease versions, compare precedence, and evaluate npm range expressions"
    >
      <div className="space-y-6">
        <ToolControls>
          {BUMPS.map((b) => (
            <Button
              key={b.type}
              size="sm"
              variant="outline"
              onClick={() => {
                const next = bumpSemver(version, b.type, preid)
                if (next) setVersion(next)
              }}
            >
              {b.label}
            </Button>
          ))}
          <CopyButton text={version} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Tags className="h-5 w-5" />
                  Version Parser & Bumper
                </CardTitle>
                <Badge variant={parsed ? "secondary" : "destructive"}>
                  {parsed ? parsed.formatted : "Invalid SemVer"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="sv-version">SemVer String</Label>
                  <Input
                    id="sv-version"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sv-preid">Pre-release Tag</Label>
                  <Input
                    id="sv-preid"
                    value={preid}
                    onChange={(e) => setPreid(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>
              </div>

              {parsed && (
                <div className="bg-muted/40 grid grid-cols-4 gap-2 rounded-lg border p-3 text-center text-xs">
                  <div>
                    <div className="text-muted-foreground">Major</div>
                    <div className="font-mono text-base font-semibold">
                      {parsed.major}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Minor</div>
                    <div className="font-mono text-base font-semibold">
                      {parsed.minor}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Patch</div>
                    <div className="font-mono text-base font-semibold">
                      {parsed.patch}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Prerelease</div>
                    <div className="truncate font-mono text-sm font-medium">
                      {parsed.prerelease.length
                        ? parsed.prerelease.join(".")
                        : "none"}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Range & Precedence Check
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="sv-range">Range (^, ~, &gt;=, ||, x)</Label>
                  <Badge variant={rangeOk ? "secondary" : "destructive"}>
                    {!rangeValid
                      ? "Invalid Range"
                      : rangeOk
                        ? "Satisfies Range"
                        : "Out of Range"}
                  </Badge>
                </div>
                <Input
                  id="sv-range"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  className="font-mono text-sm"
                />
                <div className="flex items-center gap-2 pt-1">
                  <Switch
                    id="sv-prerelease"
                    checked={includePrerelease}
                    onCheckedChange={setIncludePrerelease}
                  />
                  <Label htmlFor="sv-prerelease">
                    Include prereleases (npm excludes them by default)
                  </Label>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="sv-compare">Compare Against</Label>
                  <Badge variant="outline" data-testid="sv-cmp-result">
                    {cmp}
                  </Badge>
                </div>
                <Input
                  id="sv-compare"
                  value={compareWith}
                  onChange={(e) => setCompareWith(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

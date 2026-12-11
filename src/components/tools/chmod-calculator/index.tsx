"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  chmodStateToResult,
  parseChmodOctal,
  parseChmodSymbolic,
  type ChmodState,
} from "@/lib/tools/dev-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Lock } from "@/components/icons"

const INITIAL_755: ChmodState = {
  setuid: false,
  setgid: false,
  sticky: false,
  owner: { read: true, write: true, execute: true },
  group: { read: true, write: false, execute: true },
  others: { read: true, write: false, execute: true },
}

const PRESETS = ["755", "644", "600", "775", "777", "4755"]

export function ChmodCalculator() {
  const [state, setState] = useState<ChmodState>(INITIAL_755)
  const [octalInput, setOctalInput] = useState("755")
  const [symbolicInput, setSymbolicInput] = useState("rwxr-xr-x")

  const result = useMemo(() => chmodStateToResult(state), [state])

  const applyState = (next: ChmodState) => {
    setState(next)
    const r = chmodStateToResult(next)
    setOctalInput(r.hasSpecial ? r.octal4 : r.octal3)
    setSymbolicInput(r.symbolic)
  }

  const handleOctalChange = (val: string) => {
    setOctalInput(val)
    const parsed = parseChmodOctal(val)
    if (parsed) {
      setState(parsed)
      setSymbolicInput(chmodStateToResult(parsed).symbolic)
    }
  }

  const handleSymbolicChange = (val: string) => {
    setSymbolicInput(val)
    const parsed = parseChmodSymbolic(val)
    if (parsed) {
      setState(parsed)
      const r = chmodStateToResult(parsed)
      setOctalInput(r.hasSpecial ? r.octal4 : r.octal3)
    }
  }

  const togglePerm = (
    role: "owner" | "group" | "others",
    perm: "read" | "write" | "execute",
    checked: boolean
  ) => {
    applyState({
      ...state,
      [role]: { ...state[role], [perm]: checked },
    })
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Chmod Calculator"
      description="Convert Unix file permissions bidirectionally between rwx checkboxes, 3/4-digit octal modes, symbolic strings, and binary masks"
    >
      <div className="space-y-6">
        <ToolControls>
          <span className="text-muted-foreground text-sm">Presets:</span>
          {PRESETS.map((preset) => (
            <Button
              key={preset}
              size="sm"
              variant="outline"
              onClick={() => handleOctalChange(preset)}
            >
              {preset}
            </Button>
          ))}
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lock className="h-5 w-5" />
                Permission Matrix
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-4 gap-3 text-sm">
                <div className="text-muted-foreground font-medium">Scope</div>
                <div className="font-medium">Read (4)</div>
                <div className="font-medium">Write (2)</div>
                <div className="font-medium">Exec (1)</div>

                {(["owner", "group", "others"] as const).map((role) => (
                  <div key={role} className="contents">
                    <div className="font-medium capitalize">{role}</div>
                    {(["read", "write", "execute"] as const).map((perm) => (
                      <label
                        key={`${role}-${perm}`}
                        className="flex cursor-pointer items-center gap-2"
                      >
                        <Checkbox
                          aria-label={`${role} ${perm}`}
                          checked={state[role][perm]}
                          onCheckedChange={(v) =>
                            togglePerm(role, perm, v === true)
                          }
                        />
                      </label>
                    ))}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3 border-t pt-4 text-sm">
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={state.setuid}
                    onCheckedChange={(v) =>
                      applyState({ ...state, setuid: v === true })
                    }
                  />
                  <span>SetUID (4)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={state.setgid}
                    onCheckedChange={(v) =>
                      applyState({ ...state, setgid: v === true })
                    }
                  />
                  <span>SetGID (2)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={state.sticky}
                    onCheckedChange={(v) =>
                      applyState({ ...state, sticky: v === true })
                    }
                  />
                  <span>Sticky (1)</span>
                </label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Octal, Symbolic & Binary
                </CardTitle>
                <Badge variant="outline" className="font-mono">
                  {result.octal4}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="chmod-octal">Octal Mode</Label>
                  <Input
                    id="chmod-octal"
                    value={octalInput}
                    onChange={(e) => handleOctalChange(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="chmod-symbolic">Symbolic (ls -l)</Label>
                  <Input
                    id="chmod-symbolic"
                    value={symbolicInput}
                    onChange={(e) => handleSymbolicChange(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="chmod-binary">Binary Bits</Label>
                  <CopyButton text={result.binary} />
                </div>
                <Input
                  id="chmod-binary"
                  readOnly
                  value={result.binary}
                  className="font-mono text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="chmod-command">Shell Command</Label>
                  <CopyButton text={result.command} />
                </div>
                <Input
                  id="chmod-command"
                  readOnly
                  value={result.command}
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

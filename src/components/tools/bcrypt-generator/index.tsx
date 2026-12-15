"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { hashBcrypt, parseBcryptHash, verifyBcrypt } from "@/lib/tools/bcrypt"
import { useClientValue } from "@/hooks/use-client-value"
import { Badge } from "@/components/ui/badge"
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
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import {
  CheckCircle,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "@/components/icons"

let seedHash: string | null = null
const getSeedHash = () =>
  (seedHash ??= hashBcrypt("correct-horse-battery-staple", 8, "2b"))

export function BcryptGenerator() {
  const [password, setPassword] = useState("correct-horse-battery-staple")
  const [cost, setCost] = useState(8)
  const [prefix, setPrefix] = useState<"2b" | "2a">("2b")
  const initialHash = useClientValue(getSeedHash, "")
  const [newHash, setGeneratedHash] = useState<string | null>(null)
  const generatedHash = newHash ?? initialHash

  const [verifyPasswordInput, setVerifyPasswordInput] = useState(
    "correct-horse-battery-staple"
  )
  const [typedVerifyHash, setVerifyHashInput] = useState<string | null>(null)
  const verifyHashInput = typedVerifyHash ?? initialHash

  const handleGenerate = () => {
    const nextHash = hashBcrypt(password, cost, prefix)
    setGeneratedHash(nextHash)
    setVerifyPasswordInput(password)
    setVerifyHashInput(nextHash)
  }

  const parsed = useMemo(
    () => parseBcryptHash(verifyHashInput),
    [verifyHashInput]
  )
  const matches = useMemo(() => {
    if (!verifyHashInput.trim()) return null
    return verifyBcrypt(verifyPasswordInput, verifyHashInput)
  }, [verifyPasswordInput, verifyHashInput])

  const features = getCommonFeatures(["PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Bcrypt Generator"
      description="Generate RFC-compliant OpenBSD Eksblowfish bcrypt hashes ($2b$/$2a$) and verify passwords locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="bcrypt-cost" className="text-sm whitespace-nowrap">
              Cost Rounds
            </Label>
            <Select
              value={String(cost)}
              onValueChange={(v) => setCost(Number(v))}
            >
              <SelectTrigger id="bcrypt-cost" className="w-[125px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => (
                  <SelectItem key={c} value={String(c)}>
                    {c} (2^{c})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label
              htmlFor="bcrypt-prefix"
              className="text-sm whitespace-nowrap"
            >
              Version
            </Label>
            <Select
              value={prefix}
              onValueChange={(v) => setPrefix(v as "2a" | "2b")}
            >
              <SelectTrigger id="bcrypt-prefix" className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2b">$2b$</SelectItem>
                <SelectItem value="2a">$2a$</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleGenerate}>
            <RefreshCw className="h-4 w-4" />
            Generate Hash
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-5 w-5" />
                Hash Password
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <Label htmlFor="bcrypt-input-pw">Plaintext Password</Label>
                <Input
                  id="bcrypt-input-pw"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password to hash..."
                  className="font-mono text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="bcrypt-output-hash">
                    Generated Bcrypt Hash
                  </Label>
                  <CopyButton text={generatedHash} />
                </div>
                <Input
                  id="bcrypt-output-hash"
                  readOnly
                  value={generatedHash}
                  className="font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ShieldCheck className="h-5 w-5" />
                  Verify Hash
                </CardTitle>
                {matches !== null && (
                  <Badge
                    variant={matches ? "secondary" : "destructive"}
                    className="gap-1"
                  >
                    {matches ? (
                      <>
                        <CheckCircle className="h-3.5 w-3.5" />
                        Match
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" />
                        No Match
                      </>
                    )}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <Label htmlFor="bcrypt-verify-pw">Candidate Password</Label>
                <Input
                  id="bcrypt-verify-pw"
                  value={verifyPasswordInput}
                  onChange={(e) => setVerifyPasswordInput(e.target.value)}
                  placeholder="Password to test against hash..."
                  className="font-mono text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bcrypt-verify-hash">Bcrypt Hash</Label>
                <Input
                  id="bcrypt-verify-hash"
                  value={verifyHashInput}
                  onChange={(e) => setVerifyHashInput(e.target.value)}
                  placeholder="$2b$10$..."
                  className="font-mono text-xs"
                />
              </div>

              {parsed.valid && (
                <div className="bg-muted/40 grid grid-cols-3 gap-2 rounded-lg border p-3 text-xs">
                  <div>
                    <div className="text-muted-foreground">Version</div>
                    <div className="font-mono font-medium">
                      ${parsed.version}$
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Cost</div>
                    <div className="font-mono font-medium">{parsed.cost}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Salt (22 chars)</div>
                    <div className="truncate font-mono font-medium">
                      {parsed.saltEncoded}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

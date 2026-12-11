"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  compareHmacSignatures,
  computeHmac,
  type HmacAlgorithm,
  type HmacDigest,
} from "@/lib/tools/security-tools"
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
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import {
  CheckCircle,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  RotateCcw,
  XCircle,
} from "@/components/icons"

const SAMPLE_MESSAGE = '{"event":"invoice.paid","amount":4900,"currency":"usd"}'
const SAMPLE_SECRET = "whsec_devkit_demo_signing_key"

export function HmacGenerator() {
  const [message, setMessage] = useState(SAMPLE_MESSAGE)
  const [secret, setSecret] = useState(SAMPLE_SECRET)
  const [algorithm, setAlgorithm] = useState<HmacAlgorithm>("SHA-256")
  const [showSecret, setShowSecret] = useState(true)
  const [verifySig, setVerifySig] = useState("")
  const [digest, setDigest] = useState<HmacDigest | null>(null)
  const [error, setError] = useState("")

  const hasSecret = secret.length > 0

  useEffect(() => {
    let cancelled = false
    if (!hasSecret) return
    computeHmac(message, secret, algorithm)
      .then((res) => {
        if (cancelled) return
        setDigest(res)
        setError("")
      })
      .catch((err) => {
        if (cancelled) return
        setDigest(null)
        setError(err instanceof Error ? err.message : "Failed to compute HMAC")
      })
    return () => {
      cancelled = true
    }
  }, [message, secret, algorithm, hasSecret])

  const activeDigest = hasSecret ? digest : null
  const activeError = hasSecret
    ? error
    : "Enter a non-empty secret key to sign the payload."

  const verified =
    activeDigest && verifySig.trim()
      ? compareHmacSignatures(verifySig, activeDigest)
      : null

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="HMAC Generator"
      description="Compute and verify keyed-hash message authentication codes (SHA-1, SHA-256, SHA-384, SHA-512) locally using Web Crypto"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="hmac-algo" className="text-sm whitespace-nowrap">
              Algorithm
            </Label>
            <Select
              value={algorithm}
              onValueChange={(v) => setAlgorithm(v as HmacAlgorithm)}
            >
              <SelectTrigger id="hmac-algo" className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SHA-256">HMAC-SHA256</SelectItem>
                <SelectItem value="SHA-512">HMAC-SHA512</SelectItem>
                <SelectItem value="SHA-384">HMAC-SHA384</SelectItem>
                <SelectItem value="SHA-1">HMAC-SHA1</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setMessage(SAMPLE_MESSAGE)
              setSecret(SAMPLE_SECRET)
              setVerifySig("")
            }}
          >
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setMessage("")
              setVerifySig("")
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-5 w-5" />
                Payload & Secret Key
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <Label htmlFor="hmac-secret">Secret Key</Label>
                <div className="flex gap-2">
                  <Input
                    id="hmac-secret"
                    type={showSecret ? "text" : "password"}
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    placeholder="Enter HMAC signing secret..."
                    className="font-mono text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={showSecret ? "Hide secret" : "Show secret"}
                    onClick={() => setShowSecret((s) => !s)}
                  >
                    {showSecret ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hmac-message">Message / Payload</Label>
                <Textarea
                  id="hmac-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter message or webhook JSON body..."
                  className="min-h-[160px] font-mono text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Digests & Verification
                </CardTitle>
                {activeDigest && (
                  <Badge variant="outline">
                    {algorithm} · {activeDigest.bits}-bit
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              {activeError ? (
                <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
                  {activeError}
                </div>
              ) : activeDigest ? (
                <>
                  {[
                    {
                      label: "Hex (lowercase)",
                      value: activeDigest.hex,
                      id: "hmac-hex",
                    },
                    {
                      label: "Hex (UPPERCASE)",
                      value: activeDigest.hexUpper,
                      id: "hmac-hex-upper",
                    },
                    {
                      label: "Base64",
                      value: activeDigest.base64,
                      id: "hmac-b64",
                    },
                    {
                      label: "Base64URL",
                      value: activeDigest.base64Url,
                      id: "hmac-b64url",
                    },
                  ].map((item) => (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor={item.id}
                          className="text-muted-foreground text-xs"
                        >
                          {item.label}
                        </Label>
                        <CopyButton text={item.value} />
                      </div>
                      <Input
                        id={item.id}
                        readOnly
                        value={item.value}
                        className="font-mono text-xs"
                      />
                    </div>
                  ))}
                </>
              ) : null}

              <div className="space-y-2 border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="hmac-verify">
                    Verify Signature (Hex or Base64)
                  </Label>
                  {verified !== null && (
                    <Badge
                      variant={verified ? "secondary" : "destructive"}
                      className="gap-1"
                    >
                      {verified ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" />
                          Signature Match
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          Signature Mismatch
                        </>
                      )}
                    </Badge>
                  )}
                </div>
                <Input
                  id="hmac-verify"
                  value={verifySig}
                  onChange={(e) => setVerifySig(e.target.value)}
                  placeholder="Paste expected HMAC signature to verify..."
                  className="font-mono text-xs"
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

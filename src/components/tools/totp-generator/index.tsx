"use client"

import { useEffect, useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  base32Decode,
  buildOtpAuthUri,
  formatSecret,
  generateHotp,
  generateOtpSecret,
  generateTotp,
  parseOtpAuthUri,
  verifyHotp,
  verifyTotp,
  type OtpAlgorithm,
  type OtpType,
} from "@/lib/tools/otp"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CheckCircle, RefreshCw, XCircle } from "@/components/icons"
import { ErrorNote, QrPreview } from "@/components/tools/shared/tool-panels"

export function TotpGenerator() {
  const [type, setType] = useState<OtpType>("totp")
  const [secret, setSecret] = useState("JBSWY3DPEHPK3PXP")
  const [issuer, setIssuer] = useState("DevKit")
  const [account, setAccount] = useState("dev@example.com")
  const [algorithm, setAlgorithm] = useState<OtpAlgorithm>("SHA-1")
  const [digits, setDigits] = useState(6)
  const [period, setPeriod] = useState(30)
  const [counter, setCounter] = useState(0)
  const [now, setNow] = useState(0)
  const [codes, setCodes] = useState<{
    prev: string
    current: string
    next: string
  } | null>(null)
  const [candidate, setCandidate] = useState("")
  const [verification, setVerification] = useState<string | null>(null)
  const [uriInput, setUriInput] = useState("")
  const [uriError, setUriError] = useState("")

  const keyResult = useMemo(() => {
    try {
      return { key: base32Decode(secret), error: "" }
    } catch (err) {
      return {
        key: null,
        error: err instanceof Error ? err.message : "Invalid secret",
      }
    }
  }, [secret])

  useEffect(() => {
    if (type !== "totp") return
    const first = setTimeout(() => setNow(Date.now()), 0)
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [type])

  const step = type === "totp" ? Math.floor(now / 1000 / period) : counter

  useEffect(() => {
    const key = keyResult.key
    if (!key) return
    let cancelled = false
    const run = async () => {
      if (type === "totp") {
        const base = step * period * 1000
        const opts = { period, digits, algorithm }
        const [prev, current, next] = await Promise.all([
          generateTotp(key, { ...opts, timestampMs: base - period * 1000 }),
          generateTotp(key, { ...opts, timestampMs: base }),
          generateTotp(key, { ...opts, timestampMs: base + period * 1000 }),
        ])
        if (!cancelled)
          setCodes({ prev: prev.code, current: current.code, next: next.code })
      } else {
        const [prev, current, next] = await Promise.all([
          step > 0
            ? generateHotp(key, step - 1, digits, algorithm)
            : Promise.resolve("—"),
          generateHotp(key, step, digits, algorithm),
          generateHotp(key, step + 1, digits, algorithm),
        ])
        if (!cancelled) setCodes({ prev, current, next })
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [keyResult.key, type, step, period, digits, algorithm])

  const shownCodes = keyResult.key ? codes : null
  const remaining = period - (Math.floor(now / 1000) % period)

  const uri = useMemo(
    () =>
      keyResult.key
        ? buildOtpAuthUri({
            type,
            secret,
            account,
            issuer,
            algorithm,
            digits,
            period,
            counter,
          })
        : "",
    [
      keyResult.key,
      type,
      secret,
      account,
      issuer,
      algorithm,
      digits,
      period,
      counter,
    ]
  )

  const handleVerify = async () => {
    if (!keyResult.key || !candidate.trim()) return
    const result =
      type === "totp"
        ? await verifyTotp(keyResult.key, candidate, {
            period,
            digits,
            algorithm,
            window: 1,
          })
        : await verifyHotp(keyResult.key, candidate, counter, {
            digits,
            algorithm,
          })
    if (!result.valid) {
      setVerification("invalid")
    } else if (type === "totp") {
      setVerification(
        result.drift === 0
          ? "Valid for the current step"
          : `Valid, ${result.drift === -1 ? "previous" : "next"} step (clock drift)`
      )
    } else {
      setVerification(`Valid at counter ${counter + (result.drift ?? 0)}`)
    }
  }

  const handleImport = () => {
    try {
      const parsed = parseOtpAuthUri(uriInput)
      setType(parsed.type)
      setSecret(parsed.secret)
      setAccount(parsed.account)
      setIssuer(parsed.issuer ?? "")
      setAlgorithm(parsed.algorithm ?? "SHA-1")
      setDigits(parsed.digits ?? 6)
      setPeriod(parsed.period ?? 30)
      setCounter(parsed.counter ?? 0)
      setUriError("")
    } catch (err) {
      setUriError(err instanceof Error ? err.message : "Invalid URI")
    }
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="TOTP / HOTP Generator"
      description="Generate and verify RFC 6238 time-based and RFC 4226 counter-based one-time passwords, with otpauth:// URIs and QR codes for authenticator apps"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Secret & Settings</CardTitle>
                <Tabs value={type} onValueChange={(v) => setType(v as OtpType)}>
                  <TabsList>
                    <TabsTrigger value="totp">TOTP</TabsTrigger>
                    <TabsTrigger value="hotp">HOTP</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-1.5">
                <Label htmlFor="otp-secret">Base32 secret</Label>
                <div className="flex gap-2">
                  <Input
                    id="otp-secret"
                    value={formatSecret(secret)}
                    onChange={(e) =>
                      setSecret(e.target.value.replace(/\s/g, "").toUpperCase())
                    }
                    className="font-mono text-sm"
                    spellCheck={false}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSecret(generateOtpSecret(20))}
                    aria-label="Generate a new secret"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <CopyButton text={secret} />
                </div>
                {keyResult.error && <ErrorNote>{keyResult.error}</ErrorNote>}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="otp-issuer">Issuer</Label>
                  <Input
                    id="otp-issuer"
                    value={issuer}
                    onChange={(e) => setIssuer(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="otp-account">Account</Label>
                  <Input
                    id="otp-account"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="otp-alg">Algorithm</Label>
                  <Select
                    value={algorithm}
                    onValueChange={(v) => setAlgorithm(v as OtpAlgorithm)}
                  >
                    <SelectTrigger id="otp-alg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SHA-1">SHA-1</SelectItem>
                      <SelectItem value="SHA-256">SHA-256</SelectItem>
                      <SelectItem value="SHA-512">SHA-512</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="otp-digits">Digits</Label>
                  <Select
                    value={String(digits)}
                    onValueChange={(v) => setDigits(Number(v))}
                  >
                    <SelectTrigger id="otp-digits">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="6">6</SelectItem>
                      <SelectItem value="7">7</SelectItem>
                      <SelectItem value="8">8</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {type === "totp" ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="otp-period">Period (s)</Label>
                    <Input
                      id="otp-period"
                      type="number"
                      min={5}
                      max={300}
                      value={period}
                      onChange={(e) =>
                        setPeriod(
                          Math.max(
                            5,
                            Math.min(300, Number(e.target.value) || 30)
                          )
                        )
                      }
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Label htmlFor="otp-counter">Counter</Label>
                    <Input
                      id="otp-counter"
                      type="number"
                      min={0}
                      value={counter}
                      onChange={(e) =>
                        setCounter(
                          Math.max(0, Math.floor(Number(e.target.value) || 0))
                        )
                      }
                    />
                  </div>
                )}
              </div>
              <div className="space-y-1.5 border-t pt-4">
                <Label htmlFor="otp-uri-import">Import otpauth:// URI</Label>
                <div className="flex gap-2">
                  <Input
                    id="otp-uri-import"
                    value={uriInput}
                    onChange={(e) => setUriInput(e.target.value)}
                    placeholder="otpauth://totp/Issuer:account?secret=..."
                    className="font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleImport}
                    disabled={!uriInput.trim()}
                  >
                    Import
                  </Button>
                </div>
                {uriError && <ErrorNote>{uriError}</ErrorNote>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Current Code</CardTitle>
                {type === "totp" ? (
                  <Badge variant="outline" className="font-mono tabular-nums">
                    {remaining}s left
                  </Badge>
                ) : (
                  <Badge variant="outline" className="font-mono">
                    counter {counter}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-5 pt-0">
              <div className="flex items-center justify-between gap-3 rounded-lg border p-4">
                <span
                  className="font-mono text-4xl font-semibold tracking-[0.15em] tabular-nums"
                  aria-live="polite"
                  data-testid="otp-current"
                >
                  {shownCodes?.current ?? "——————"}
                </span>
                <div className="flex gap-2">
                  {type === "hotp" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setCounter((c) => c + 1)}
                    >
                      Next
                    </Button>
                  )}
                  <CopyButton text={shownCodes?.current ?? ""} />
                </div>
              </div>
              {type === "totp" && (
                <div className="bg-secondary h-1.5 overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full transition-[width] duration-200 ease-linear"
                    style={{ width: `${(remaining / period) * 100}%` }}
                  />
                </div>
              )}
              <div className="text-muted-foreground grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-md border p-2.5">
                  Previous{" "}
                  <span className="text-foreground ml-1 font-mono">
                    {shownCodes?.prev ?? "—"}
                  </span>
                </div>
                <div className="rounded-md border p-2.5">
                  Next{" "}
                  <span className="text-foreground ml-1 font-mono">
                    {shownCodes?.next ?? "—"}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5 border-t pt-4">
                <Label htmlFor="otp-verify">Verify a code</Label>
                <div className="flex gap-2">
                  <Input
                    id="otp-verify"
                    inputMode="numeric"
                    value={candidate}
                    onChange={(e) => {
                      setCandidate(e.target.value)
                      setVerification(null)
                    }}
                    placeholder="123456"
                    className="font-mono"
                  />
                  <Button
                    type="button"
                    onClick={() => void handleVerify()}
                    disabled={!keyResult.key || !candidate.trim()}
                  >
                    Verify
                  </Button>
                </div>
                {verification && (
                  <p
                    className={`flex items-center gap-1.5 text-sm ${verification === "invalid" ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}
                  >
                    {verification === "invalid" ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      <CheckCircle className="h-4 w-4" />
                    )}
                    {verification === "invalid"
                      ? type === "totp"
                        ? "Invalid (checked ±1 step)"
                        : "Invalid (checked 10 counters ahead)"
                      : verification}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Authenticator Setup</CardTitle>
              <CopyButton text={uri} />
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 items-center gap-6 pt-0 md:grid-cols-[auto_1fr]">
            <QrPreview
              data={uri}
              size={200}
              filename="otpauth-qr"
              label="QR code for the otpauth URI"
            />
            <div className="min-w-0 space-y-2">
              <p className="text-muted-foreground text-sm">
                Scan with Google Authenticator, 1Password, Authy, or any RFC
                6238 app. Most apps ignore non-default algorithm, digits, and
                period values.
              </p>
              <code className="bg-muted block rounded-md p-3 font-mono text-xs break-all">
                {uri || "Fix the secret to build a URI"}
              </code>
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

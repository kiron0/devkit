"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { buildIban, IBAN_COUNTRIES, validateIban } from "@/lib/tools/iban"
import { Badge } from "@/components/ui/badge"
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
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CheckCircle, XCircle } from "@/components/icons"
import { ErrorNote } from "@/components/tools/shared/tool-panels"

const COUNTRY_LIST = Object.values(IBAN_COUNTRIES).sort((a, b) =>
  a.name.localeCompare(b.name)
)

export function IbanValidator() {
  const [input, setInput] = useState("GB82 WEST 1234 5698 7654 32")
  const [batch, setBatch] = useState(
    "DE89 3704 0044 0532 0130 00\nNL91ABNA0417164300\nFR14 2004 1010 0505 0001 3M02 607"
  )
  const [country, setCountry] = useState("DE")
  const [bban, setBban] = useState("370400440532013000")

  const result = useMemo(() => validateIban(input), [input])
  const batchResults = useMemo(
    () =>
      batch
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => ({ line: l, result: validateIban(l) })),
    [batch]
  )
  const built = useMemo(() => {
    try {
      return { iban: buildIban(country, bban), error: "" }
    } catch (err) {
      return {
        iban: "",
        error: err instanceof Error ? err.message : "Invalid input",
      }
    }
  }, [country, bban])
  const builtCheck = built.iban ? validateIban(built.iban) : null

  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])

  return (
    <ToolLayout
      title="IBAN Validator"
      description="Validate International Bank Account Numbers with ISO 13616 mod-97 checksums and per-country lengths, batch-check lists, and compute check digits"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Check an IBAN</CardTitle>
                <Badge variant={result.valid ? "default" : "destructive"}>
                  {result.valid ? "Valid" : "Invalid"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Input
                aria-label="IBAN"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="font-mono"
                spellCheck={false}
                autoComplete="off"
              />
              <ul className="space-y-2">
                {result.checks.map((c) => (
                  <li key={c.label} className="flex items-start gap-2 text-sm">
                    {c.pass ? (
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span className="font-medium">{c.label}</span>
                    <span className="text-muted-foreground">{c.detail}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm">
              {[
                ["Print format", result.formatted],
                ["Electronic format", result.electronic],
                [
                  "Country",
                  result.country
                    ? `${result.country.name} (${result.countryCode})`
                    : result.countryCode,
                ],
                ["Check digits", result.checkDigits],
                ["BBAN", result.bban],
                [
                  "SEPA",
                  result.country ? (result.country.sepa ? "Yes" : "No") : "—",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 border-b pb-2 last:border-b-0"
                >
                  <span className="text-muted-foreground">{label}</span>
                  <span className="flex min-w-0 items-center gap-2 font-mono break-all">
                    {value || "—"}
                    {(label === "Print format" ||
                      label === "Electronic format") &&
                      value && <CopyButton text={value} />}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Batch check</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                aria-label="IBANs, one per line"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="min-h-[140px] font-mono text-sm"
              />
              <ul className="divide-y rounded-md border text-sm">
                {batchResults.map(({ line, result: r }, i) => (
                  <li
                    key={`${i}-${line}`}
                    className="flex items-center justify-between gap-3 p-2.5"
                  >
                    <span className="min-w-0 font-mono break-all">
                      {r.formatted}
                    </span>
                    {r.valid ? (
                      <Badge variant="secondary">Valid</Badge>
                    ) : (
                      <Badge variant="destructive">
                        {r.checks.find((c) => !c.pass)?.label ?? "Invalid"}
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Compute check digits</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_2fr]">
                <div className="space-y-1.5">
                  <Label htmlFor="iban-country">Country</Label>
                  <Select value={country} onValueChange={setCountry}>
                    <SelectTrigger id="iban-country">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRY_LIST.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.code} · {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="iban-bban">BBAN (account part)</Label>
                  <Input
                    id="iban-bban"
                    value={bban}
                    onChange={(e) => setBban(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
              {built.error ? (
                <ErrorNote>{built.error}</ErrorNote>
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-md border p-3">
                  <span className="font-mono break-all">
                    {builtCheck?.formatted}
                  </span>
                  <CopyButton text={built.iban} />
                </div>
              )}
              {builtCheck && !builtCheck.valid && (
                <p className="text-muted-foreground text-sm">
                  Check digits are correct, but{" "}
                  {IBAN_COUNTRIES[country]?.name ?? country} IBANs have{" "}
                  {IBAN_COUNTRIES[country]?.length} characters (
                  {builtCheck.electronic.length} here).
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

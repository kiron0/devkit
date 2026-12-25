"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  checkBip39Phrase,
  deriveBip39Seed,
  generateBip39Phrase,
  type Bip39WordCount,
} from "@/lib/tools/security-tools"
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
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { RefreshCw, ShieldCheck } from "@/components/icons"

let seedPhrase: string | null = null
const getSeedPhrase = () => (seedPhrase ??= generateBip39Phrase(12))

export function Bip39Passphrase() {
  const [wordCount, setWordCount] = useState<Bip39WordCount>(12)
  const seedMnemonic = useClientValue(getSeedPhrase, "")
  const [typedMnemonic, setMnemonic] = useState<string | null>(null)
  const mnemonic = typedMnemonic ?? seedMnemonic
  const [passphrase, setPassphrase] = useState("")
  const [seedInfo, setSeedInfo] = useState<{
    seedHex: string
    entropyBits: number
    wordCount: number
  }>({ seedHex: "", entropyBits: 128, wordCount: 12 })

  const hasMnemonic = mnemonic.trim().length > 0

  useEffect(() => {
    let cancelled = false
    if (!hasMnemonic) return
    deriveBip39Seed(mnemonic, passphrase).then((res) => {
      if (!cancelled) {
        setSeedInfo({
          seedHex: res.seedHex,
          entropyBits: res.entropyBits,
          wordCount: res.wordCount,
        })
      }
    })
    return () => {
      cancelled = true
    }
  }, [mnemonic, passphrase, hasMnemonic])

  const effectiveSeedInfo = hasMnemonic
    ? seedInfo
    : { seedHex: "", entropyBits: 0, wordCount: 0 }

  const check = checkBip39Phrase(mnemonic)
  const words = mnemonic.trim().split(/\s+/).filter(Boolean)
  const features = getCommonFeatures(["PRIVACY", "COPY_READY", "REAL_TIME"])

  return (
    <ToolLayout
      title="BIP39 Passphrase"
      description="Generate BIP39 recovery phrases from the full 2048-word English list, check the checksum of an existing phrase, and derive its 512-bit seed offline"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="bip39-words" className="text-sm whitespace-nowrap">
              Word Count
            </Label>
            <Select
              value={String(wordCount)}
              onValueChange={(v) => {
                const count = Number(v) as Bip39WordCount
                setWordCount(count)
                setMnemonic(generateBip39Phrase(count))
              }}
            >
              <SelectTrigger id="bip39-words" className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[12, 15, 18, 21, 24].map((count) => (
                  <SelectItem key={count} value={String(count)}>
                    {count} words
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={() => setMnemonic(generateBip39Phrase(wordCount))}>
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </Button>
          <CopyButton text={mnemonic} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ShieldCheck className="h-5 w-5" />
                  Mnemonic Words
                </CardTitle>
                <Badge variant="outline">
                  {effectiveSeedInfo.wordCount} words · ~
                  {effectiveSeedInfo.entropyBits}-bit
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {words.map((word, idx) => (
                  <div
                    key={`${idx}-${word}`}
                    className="bg-muted/40 flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm"
                  >
                    <span className="text-muted-foreground w-5 text-xs">
                      {idx + 1}.
                    </span>
                    <span className="font-mono font-medium">{word}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bip39-editable">
                  Mnemonic Phrase (editable)
                </Label>
                <Textarea
                  id="bip39-editable"
                  value={mnemonic}
                  onChange={(e) => setMnemonic(e.target.value)}
                  placeholder="Paste or edit space-separated BIP39 words..."
                  className="min-h-[84px] font-mono text-sm"
                />
                {hasMnemonic && (
                  <p
                    role="status"
                    className={
                      check.valid
                        ? "text-positive text-xs"
                        : "text-destructive text-xs"
                    }
                  >
                    {check.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                512-Bit Seed Derivation (PBKDF2-HMAC-SHA512)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <Label htmlFor="bip39-passphrase">
                  Optional BIP39 Passphrase (salt: mnemonic + passphrase)
                </Label>
                <Input
                  id="bip39-passphrase"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Optional extra passphrase..."
                  className="font-mono text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="bip39-seed">
                    Derived Seed (128 hex chars)
                  </Label>
                  <CopyButton text={effectiveSeedInfo.seedHex} />
                </div>
                <Textarea
                  id="bip39-seed"
                  readOnly
                  value={effectiveSeedInfo.seedHex}
                  className="min-h-[120px] font-mono text-xs break-all"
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

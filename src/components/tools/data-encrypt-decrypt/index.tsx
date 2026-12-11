"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  decryptData,
  encryptData,
  type CipherMode,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { ArrowRight, Lock, RotateCcw } from "@/components/icons"

export function DataEncryptDecrypt() {
  const [tab, setTab] = useState<"encrypt" | "decrypt">("encrypt")
  const [mode, setMode] = useState<CipherMode>("AES-GCM")
  const [iterations, setIterations] = useState("100000")

  const [plaintext, setPlaintext] = useState(
    '{"apiKey":"dk_live_98213","region":"us-east-1"}'
  )
  const [encryptPassphrase, setEncryptPassphrase] =
    useState("strong-secret-key")
  const [ciphertext, setCiphertext] = useState("")
  const [encryptError, setEncryptError] = useState("")

  const [decryptInput, setDecryptInput] = useState("")
  const [decryptPassphrase, setDecryptPassphrase] =
    useState("strong-secret-key")
  const [decryptedText, setDecryptedText] = useState("")
  const [decryptMeta, setDecryptMeta] = useState("")
  const [decryptError, setDecryptError] = useState("")

  const handleEncrypt = async () => {
    setEncryptError("")
    try {
      const token = await encryptData(plaintext, encryptPassphrase, {
        mode,
        iterations: Number(iterations) || 100_000,
      })
      setCiphertext(token)
    } catch (err) {
      setEncryptError(err instanceof Error ? err.message : "Encryption failed")
    }
  }

  const handleDecrypt = async () => {
    setDecryptError("")
    setDecryptedText("")
    setDecryptMeta("")
    try {
      const res = await decryptData(decryptInput, decryptPassphrase)
      setDecryptedText(res.plaintext)
      setDecryptMeta(
        `${res.mode} · ${res.iterations.toLocaleString()} PBKDF2 iterations`
      )
    } catch (err) {
      setDecryptError(err instanceof Error ? err.message : "Decryption failed")
    }
  }

  const sendToDecrypt = () => {
    if (!ciphertext) return
    setDecryptInput(ciphertext)
    setDecryptPassphrase(encryptPassphrase)
    setTab("decrypt")
  }

  const features = getCommonFeatures(["PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Data Encrypt · Decrypt"
      description="Authenticated in-browser AES-256 encryption using PBKDF2-HMAC-SHA256 key derivation and AES-GCM or AES-CBC + HMAC-SHA256"
    >
      <div className="space-y-6">
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as "encrypt" | "decrypt")}
        >
          <ToolControls>
            <TabsList>
              <TabsTrigger value="encrypt">Encrypt</TabsTrigger>
              <TabsTrigger value="decrypt">Decrypt</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              <Label
                htmlFor="cipher-mode"
                className="text-sm whitespace-nowrap"
              >
                Cipher
              </Label>
              <Select
                value={mode}
                onValueChange={(v) => setMode(v as CipherMode)}
              >
                <SelectTrigger id="cipher-mode" className="w-[185px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AES-GCM">AES-256-GCM</SelectItem>
                  <SelectItem value="AES-CBC-HMAC">
                    AES-256-CBC + HMAC
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Label
                htmlFor="cipher-iter"
                className="text-sm whitespace-nowrap"
              >
                PBKDF2 Rounds
              </Label>
              <Input
                id="cipher-iter"
                type="number"
                min={10000}
                max={600000}
                step={10000}
                value={iterations}
                onChange={(e) => setIterations(e.target.value)}
                className="w-[110px]"
              />
            </div>

            <Button
              variant="outline"
              onClick={() => {
                setPlaintext("")
                setCiphertext("")
                setDecryptInput("")
                setDecryptedText("")
                setEncryptError("")
                setDecryptError("")
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
          </ToolControls>

          <TabsContent value="encrypt" className="mt-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Lock className="h-5 w-5" />
                    Plaintext & Passphrase
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <div className="space-y-2">
                    <Label htmlFor="enc-pass">Encryption Passphrase</Label>
                    <Input
                      id="enc-pass"
                      value={encryptPassphrase}
                      onChange={(e) => setEncryptPassphrase(e.target.value)}
                      placeholder="Enter strong passphrase..."
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="enc-plain">Plaintext</Label>
                    <Textarea
                      id="enc-plain"
                      value={plaintext}
                      onChange={(e) => setPlaintext(e.target.value)}
                      placeholder="Enter text or JSON to encrypt..."
                      className="min-h-[180px] font-mono text-sm"
                    />
                  </div>
                  <Button onClick={handleEncrypt} className="w-full">
                    Encrypt Data
                  </Button>
                  {encryptError && (
                    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                      {encryptError}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Encrypted Envelope
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {ciphertext && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={sendToDecrypt}
                        >
                          Send to Decrypt
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <CopyButton text={ciphertext} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Textarea
                    readOnly
                    value={ciphertext}
                    placeholder="Click 'Encrypt Data' to generate an authenticated DK1 envelope..."
                    className="min-h-[260px] font-mono text-xs break-all"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="decrypt" className="mt-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Encrypted Payload</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <div className="space-y-2">
                    <Label htmlFor="dec-pass">Decryption Passphrase</Label>
                    <Input
                      id="dec-pass"
                      value={decryptPassphrase}
                      onChange={(e) => setDecryptPassphrase(e.target.value)}
                      placeholder="Passphrase used during encryption..."
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dec-cipher">
                      Ciphertext Envelope (DK1...)
                    </Label>
                    <Textarea
                      id="dec-cipher"
                      value={decryptInput}
                      onChange={(e) => setDecryptInput(e.target.value)}
                      placeholder="Paste DK1... encrypted payload..."
                      className="min-h-[180px] font-mono text-xs break-all"
                    />
                  </div>
                  <Button onClick={handleDecrypt} className="w-full">
                    Decrypt Payload
                  </Button>
                  {decryptError && (
                    <div
                      role="alert"
                      className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm"
                    >
                      {decryptError}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Decrypted Output</CardTitle>
                    <div className="flex items-center gap-2">
                      {decryptMeta && (
                        <Badge variant="outline">{decryptMeta}</Badge>
                      )}
                      <CopyButton text={decryptedText} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Textarea
                    readOnly
                    value={decryptedText}
                    placeholder="Verified plaintext appears here..."
                    className="min-h-[260px] font-mono text-sm"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

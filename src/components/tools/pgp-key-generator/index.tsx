"use client"

import { useState } from "react"
import {
  Download,
  Eye,
  EyeOff,
  Key,
  RefreshCw,
} from "@/components/icons"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  type GeneratedKeyPair,
  generatePgpKeyPair,
  type PgpAlgorithm,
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

function downloadAsc(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function PgpKeyGenerator() {
  const [name, setName] = useState("Ada Lovelace")
  const [email, setEmail] = useState("ada@example.com")
  const [comment, setComment] = useState("DevKit Signing Key")
  const [algorithm, setAlgorithm] = useState<PgpAlgorithm>("ECDSA-P256")
  const [keyPair, setKeyPair] = useState<GeneratedKeyPair | null>(null)
  const [generating, setGenerating] = useState(false)
  const [showPrivate, setShowPrivate] = useState(false)

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const pair = await generatePgpKeyPair({
        name,
        email,
        comment,
        algorithm,
      })
      setKeyPair(pair)
    } finally {
      setGenerating(false)
    }
  }

  const features = getCommonFeatures(["PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="PGP Key Generator"
      description="Generate ECC (P-256 / P-384) or RSA (2048 / 4096) key pairs with CRC-24 OpenPGP-armored blocks and SHA-256 fingerprints"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Key className="h-5 w-5" />
              Identity & Key Parameters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="pgp-name">Name</Label>
                <Input
                  id="pgp-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pgp-email">Email</Label>
                <Input
                  id="pgp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pgp-comment">Comment (optional)</Label>
                <Input
                  id="pgp-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Work, Personal..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pgp-algo">Algorithm</Label>
                <Select
                  value={algorithm}
                  onValueChange={(v) => setAlgorithm(v as PgpAlgorithm)}
                >
                  <SelectTrigger id="pgp-algo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ECDSA-P256">ECC P-256 (Fast)</SelectItem>
                    <SelectItem value="ECDSA-P384">ECC P-384</SelectItem>
                    <SelectItem value="RSA-2048">RSA 2048-bit</SelectItem>
                    <SelectItem value="RSA-4096">RSA 4096-bit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <ToolControls>
              <Button onClick={handleGenerate} disabled={generating}>
                <RefreshCw className="h-4 w-4" />
                {generating ? "Generating..." : "Generate Key Pair"}
              </Button>
              {keyPair && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="outline">Key ID: {keyPair.keyId}</Badge>
                  <Badge variant="outline" className="font-mono">
                    {keyPair.fingerprint}
                  </Badge>
                </div>
              )}
            </ToolControls>
          </CardContent>
        </Card>

        {keyPair && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Public Key (.asc)</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadAsc(
                          `public-${keyPair.keyId}.asc`,
                          keyPair.publicKeyArmored
                        )
                      }
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                    <CopyButton text={keyPair.publicKeyArmored} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <Textarea
                  aria-label="Armored Public Key"
                  readOnly
                  value={keyPair.publicKeyArmored}
                  className="min-h-[260px] font-mono text-xs"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Private Key (.asc)</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowPrivate((v) => !v)}
                    >
                      {showPrivate ? (
                        <>
                          <EyeOff className="h-4 w-4" />
                          Hide Private Key
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4" />
                          Reveal Private Key
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadAsc(
                          `private-${keyPair.keyId}.asc`,
                          keyPair.privateKeyArmored
                        )
                      }
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                    <CopyButton text={keyPair.privateKeyArmored} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <Textarea
                  aria-label="Armored Private Key"
                  readOnly
                  value={
                    showPrivate
                      ? keyPair.privateKeyArmored
                      : "Private key hidden for safety. Click 'Reveal Private Key' or use Copy/Download."
                  }
                  className="min-h-[260px] font-mono text-xs"
                />
              </CardContent>
            </Card>
          </div>
        )}

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

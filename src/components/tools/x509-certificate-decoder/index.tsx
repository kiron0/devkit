"use client"

import { useEffect, useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  decodePemInput,
  digestHex,
  formatDistinguishedName,
  getValidityStatus,
  spkiPin,
  type DecodedPem,
} from "@/lib/tools/x509"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RotateCcw, Upload } from "@/components/icons"
import { EmptyOutput, ErrorNote } from "@/components/tools/shared/tool-panels"

const SAMPLE_CERT = `-----BEGIN CERTIFICATE-----
MIICCjCCAbGgAwIBAgIDGis8MAoGCCqGSM49BAMCMDoxCzAJBgNVBAYTAlVTMRQw
EgYDVQQKDAtEZXZLaXQgTGFiczEVMBMGA1UEAwwMZXhhbXBsZS50ZXN0MB4XDTI2
MTIxNDE3MjkyOFoXDTM2MTIxMTE3MjkyOFowOjELMAkGA1UEBhMCVVMxFDASBgNV
BAoMC0RldktpdCBMYWJzMRUwEwYDVQQDDAxleGFtcGxlLnRlc3QwWTATBgcqhkjO
PQIBBggqhkjOPQMBBwNCAAQyux9eVhWs+SNgJCwdbGYH0iyuUgfRlQNpQR7EGQCp
gS5Vac/35fCowu8wWVmRWo5mtJhJ+/kQSH39iCCeUHZSo4GlMIGiMB0GA1UdDgQW
BBTWkkyS6Q/3jyKcLLCDJIqXTC4svjAPBgNVHRMBAf8EBTADAQH/MEEGA1UdEQQ6
MDiCDGV4YW1wbGUudGVzdIIQd3d3LmV4YW1wbGUudGVzdIcEfwAAAYEQb3BzQGV4
YW1wbGUudGVzdDAOBgNVHQ8BAf8EBAMCB4AwHQYDVR0lBBYwFAYIKwYBBQUHAwEG
CCsGAQUFBwMCMAoGCCqGSM49BAMCA0cAMEQCIAEiu18T441C3Ew7NALiXPs97Aj0
lEhVCFD4SCX01pQHAiAyeTkWvzlomT+ErzuGmGbpz7aPrsWGqkTpb8s4rB4oiw==
-----END CERTIFICATE-----`

interface Fingerprints {
  sha1: string
  sha256: string
  pin: string
}

function Row({
  label,
  value,
  mono = true,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b py-2.5 last:border-b-0 sm:grid-cols-[180px_1fr] sm:gap-4">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className={`min-w-0 text-sm break-all ${mono ? "font-mono" : ""}`}>
        {value || "—"}
      </dd>
    </div>
  )
}

function formatDate(d: Date) {
  return `${d
    .toISOString()
    .replace("T", " ")
    .replace(/\.\d+Z$/, " UTC")}`
}

function DecodedCard({ item, index }: { item: DecodedPem; index: number }) {
  const [prints, setPrints] = useState<Fingerprints | null>(null)

  useEffect(() => {
    let cancelled = false
    void Promise.all([
      digestHex("SHA-1", item.der),
      digestHex("SHA-256", item.der),
      spkiPin(item.publicKey.spki),
    ]).then(([sha1, sha256, pin]) => {
      if (!cancelled) setPrints({ sha1, sha256, pin })
    })
    return () => {
      cancelled = true
    }
  }, [item])

  const cn = item.subject.find((e) => e.name === "CN")?.value
  const status = item.kind === "certificate" ? getValidityStatus(item) : null
  const keyLabel = [
    item.publicKey.algorithm,
    item.publicKey.curve,
    item.publicKey.bits ? `${item.publicKey.bits} bit` : "",
    item.publicKey.exponent ? `e=${item.publicKey.exponent}` : "",
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Card className="min-w-0">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg break-all">
            {index + 1}.{" "}
            {cn || formatDistinguishedName(item.subject) || "Unnamed"}
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">
              {item.kind === "certificate"
                ? `X.509 v${item.version}`
                : "CSR (PKCS#10)"}
            </Badge>
            {item.kind === "certificate" && item.isCa && (
              <Badge variant="secondary">CA</Badge>
            )}
            {item.kind === "certificate" && item.selfSigned && (
              <Badge variant="secondary">Self-signed</Badge>
            )}
            {status && (
              <Badge
                variant={status.state === "valid" ? "default" : "destructive"}
              >
                {status.state === "valid"
                  ? `Valid, ${status.days} days left`
                  : status.state === "expired"
                    ? `Expired ${status.days} days ago`
                    : `Not valid for ${status.days} more days`}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <dl>
          <Row label="Subject" value={formatDistinguishedName(item.subject)} />
          {item.kind === "certificate" && (
            <Row label="Issuer" value={formatDistinguishedName(item.issuer)} />
          )}
          {item.kind === "certificate" && (
            <Row label="Serial number" value={item.serialNumber} />
          )}
          {item.kind === "certificate" && (
            <Row label="Not before" value={formatDate(item.notBefore)} />
          )}
          {item.kind === "certificate" && (
            <Row label="Not after" value={formatDate(item.notAfter)} />
          )}
          <Row label="Public key" value={keyLabel} mono={false} />
          <Row
            label="Signature algorithm"
            value={item.signatureAlgorithm}
            mono={false}
          />
          {item.subjectAltNames.length > 0 && (
            <div className="grid grid-cols-1 gap-1 border-b py-2.5 sm:grid-cols-[180px_1fr] sm:gap-4">
              <dt className="text-muted-foreground text-sm">
                Alternative names
              </dt>
              <dd className="flex min-w-0 flex-wrap gap-1.5">
                {item.subjectAltNames.map((n, i) => (
                  <Badge
                    key={`${n.type}-${n.value}-${i}`}
                    variant="outline"
                    className="font-mono font-normal"
                  >
                    {n.type}: {n.value}
                  </Badge>
                ))}
              </dd>
            </div>
          )}
          {prints && (
            <>
              <Row label="SHA-256 fingerprint" value={prints.sha256} />
              <Row label="SHA-1 fingerprint" value={prints.sha1} />
              <Row label="SPKI pin (SHA-256)" value={prints.pin} />
            </>
          )}
        </dl>
        {item.extensions.length > 0 && (
          <div className="mt-5 space-y-2">
            <h3 className="text-sm font-medium">Extensions</h3>
            <div className="divide-y rounded-md border">
              {item.extensions.map((ext) => (
                <div key={ext.oid} className="space-y-1 p-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-medium">{ext.name}</span>
                    {ext.name !== ext.oid && (
                      <span className="text-muted-foreground font-mono text-xs">
                        {ext.oid}
                      </span>
                    )}
                    {ext.critical && (
                      <Badge variant="destructive">critical</Badge>
                    )}
                  </div>
                  <ul className="text-muted-foreground space-y-0.5 font-mono text-xs break-all">
                    {ext.values.map((v, i) => (
                      <li key={`${i}-${v}`}>{v}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
        {prints && (
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyButton text={prints.sha256} showText title="SHA-256" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function X509CertificateDecoder() {
  const [input, setInput] = useState(SAMPLE_CERT)

  const { items, error } = useMemo(() => {
    if (!input.trim()) return { items: [] as DecodedPem[], error: "" }
    try {
      return { items: decodePemInput(input), error: "" }
    } catch (err) {
      return {
        items: [] as DecodedPem[],
        error: err instanceof Error ? err.message : "Could not decode input",
      }
    }
  }, [input])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    const buf = new Uint8Array(await file.arrayBuffer())
    const text = new TextDecoder().decode(buf)
    if (text.includes("-----BEGIN")) {
      setInput(text)
    } else {
      let binary = ""
      buf.forEach((b) => (binary += String.fromCharCode(b)))
      setInput(btoa(binary))
    }
  }

  const features = getCommonFeatures(["REAL_TIME", "FILE_SUPPORT", "PRIVACY"])

  return (
    <ToolLayout
      title="X.509 Certificate Decoder"
      description="Decode PEM or DER certificates, chains, and certificate signing requests: subject, issuer, SANs, validity, key details, extensions, and fingerprints"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE_CERT)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button variant="outline" asChild>
            <label className="cursor-pointer">
              <Upload className="h-4 w-4" />
              Open file
              <input
                type="file"
                accept=".pem,.crt,.cer,.der,.csr,.req"
                className="sr-only"
                onChange={(e) => void handleFile(e.target.files?.[0])}
              />
            </label>
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">PEM, chain, or Base64 DER</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <Textarea
              aria-label="Certificate input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="-----BEGIN CERTIFICATE-----"
              className="min-h-[200px] font-mono text-xs"
              spellCheck={false}
            />
            {error && <ErrorNote>{error}</ErrorNote>}
          </CardContent>
        </Card>

        {items.length > 0 ? (
          <div className="space-y-6">
            {items.map((item, i) => (
              <DecodedCard
                key={`${i}-${item.der.length}-${item.der[item.der.length - 1]}`}
                item={item}
                index={i}
              />
            ))}
          </div>
        ) : (
          !error && (
            <EmptyOutput>Paste a certificate or CSR to decode it</EmptyOutput>
          )
        )}

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

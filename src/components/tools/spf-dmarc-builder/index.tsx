"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildDmarc,
  buildSpf,
  parseDmarc,
  parseSpf,
  SPF_PROVIDERS,
  type DmarcConfig,
  type Issue,
  type SpfQualifier,
} from "@/lib/tools/email-tools"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { FindingList } from "@/components/tools/shared/tool-panels"

const toFindings = (issues: Issue[]) =>
  issues.length
    ? issues.map((i) => ({
        level:
          i.severity === "error"
            ? ("fail" as const)
            : i.severity === "warning"
              ? ("warn" as const)
              : ("info" as const),
        title: i.message,
      }))
    : [{ level: "pass" as const, title: "No problems found" }]

const lines = (s: string) => s.split(/[\s,]+/).filter(Boolean)

function RecordBox({ host, value }: { host: string; value: string }) {
  return (
    <div className="space-y-2 rounded-md border p-3">
      <div className="grid grid-cols-[80px_1fr] gap-2 text-sm">
        <span className="text-muted-foreground">Type</span>
        <code className="font-mono">TXT</code>
        <span className="text-muted-foreground">Host</span>
        <code className="font-mono">{host}</code>
        <span className="text-muted-foreground">Value</span>
        <span className="flex min-w-0 items-start gap-2">
          <code className="min-w-0 flex-1 font-mono break-all">{value}</code>
          <CopyButton text={value} />
        </span>
      </div>
    </div>
  )
}

function SpfPanel() {
  const [providers, setProviders] = useState<string[]>(["google"])
  const [mx, setMx] = useState(true)
  const [a, setA] = useState(false)
  const [ip4, setIp4] = useState("203.0.113.10")
  const [ip6, setIp6] = useState("")
  const [includes, setIncludes] = useState("")
  const [all, setAll] = useState<SpfQualifier>("~")
  const [check, setCheck] = useState(
    "v=spf1 include:_spf.google.com include:sendgrid.net ip4:198.51.100.0/24 ptr ?all"
  )

  const record = buildSpf({
    mx,
    a,
    ip4: lines(ip4),
    ip6: lines(ip6),
    includes: [
      ...SPF_PROVIDERS.filter((p) => providers.includes(p.id)).map(
        (p) => p.include
      ),
      ...lines(includes),
    ],
    all,
  })
  const builtParse = useMemo(() => parseSpf(record), [record])
  const checked = useMemo(() => parseSpf(check), [check])

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Build SPF</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="space-y-2">
            <Label>Email providers</Label>
            <div className="grid grid-cols-2 gap-2">
              {SPF_PROVIDERS.map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={providers.includes(p.id)}
                    onCheckedChange={(v) =>
                      setProviders((ps) =>
                        v ? [...ps, p.id] : ps.filter((x) => x !== p.id)
                      )
                    }
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <Checkbox
                checked={mx}
                onCheckedChange={(v) => setMx(v === true)}
              />
              Domain&apos;s MX servers
            </label>
            <label className="flex items-center gap-2">
              <Checkbox checked={a} onCheckedChange={(v) => setA(v === true)} />
              Domain&apos;s A record
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="spf-ip4">IPv4 addresses or ranges</Label>
              <Input
                id="spf-ip4"
                value={ip4}
                onChange={(e) => setIp4(e.target.value)}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="spf-ip6">IPv6 addresses or ranges</Label>
              <Input
                id="spf-ip6"
                value={ip6}
                onChange={(e) => setIp6(e.target.value)}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="spf-inc">Other includes</Label>
              <Input
                id="spf-inc"
                value={includes}
                onChange={(e) => setIncludes(e.target.value)}
                placeholder="spf.example.net"
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="spf-all">Everything else</Label>
              <Select
                value={all}
                onValueChange={(v) => setAll(v as SpfQualifier)}
              >
                <SelectTrigger id="spf-all">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="~">
                    ~all soft fail (recommended start)
                  </SelectItem>
                  <SelectItem value="-">-all hard fail</SelectItem>
                  <SelectItem value="?">?all neutral</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <RecordBox host="@" value={record} />
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline">
              {builtParse.lookups} / 10 DNS lookups
            </Badge>
            <span className="text-muted-foreground">
              {record.length} characters
            </span>
          </div>
          <FindingList items={toFindings(builtParse.issues)} />
        </CardContent>
      </Card>
      <Card className="min-w-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Check an SPF record</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          <Textarea
            aria-label="SPF record to check"
            value={check}
            onChange={(e) => setCheck(e.target.value)}
            className="min-h-[90px] font-mono text-xs"
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-1.5">
            {checked.terms.map((t, i) => (
              <Badge
                key={`${i}-${t.raw}`}
                variant="outline"
                className="font-mono font-normal"
              >
                {t.raw}
              </Badge>
            ))}
          </div>
          <Badge variant="outline">{checked.lookups} direct DNS lookups</Badge>
          <FindingList items={toFindings(checked.issues)} />
        </CardContent>
      </Card>
    </div>
  )
}

function DmarcPanel() {
  const [cfg, setCfg] = useState<DmarcConfig>({
    p: "quarantine",
    sp: "",
    pct: 100,
    rua: ["dmarc-reports@example.com"],
    ruf: [],
    adkim: "r",
    aspf: "r",
    fo: "0",
  })
  const [rua, setRua] = useState("dmarc-reports@example.com")
  const [ruf, setRuf] = useState("")
  const [check, setCheck] = useState(
    "v=DMARC1; p=none; rua=mailto:dmarc@example.com; pct=100; sp=reject"
  )

  const record = buildDmarc({ ...cfg, rua: lines(rua), ruf: lines(ruf) })
  const builtParse = useMemo(() => parseDmarc(record), [record])
  const checked = useMemo(() => parseDmarc(check), [check])
  const policySelect = (
    id: string,
    value: string,
    onChange: (v: string) => void,
    allowInherit = false
  ) => (
    <Select
      value={value || "inherit"}
      onValueChange={(v) => onChange(v === "inherit" ? "" : v)}
    >
      <SelectTrigger id={id}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {allowInherit && (
          <SelectItem value="inherit">Same as domain</SelectItem>
        )}
        <SelectItem value="none">none (monitor)</SelectItem>
        <SelectItem value="quarantine">quarantine (spam folder)</SelectItem>
        <SelectItem value="reject">reject</SelectItem>
      </SelectContent>
    </Select>
  )

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Build DMARC</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dm-p">Policy</Label>
              {policySelect("dm-p", cfg.p, (v) =>
                setCfg({ ...cfg, p: v as DmarcConfig["p"] })
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dm-sp">Subdomain policy</Label>
              {policySelect(
                "dm-sp",
                cfg.sp ?? "",
                (v) => setCfg({ ...cfg, sp: v as DmarcConfig["sp"] }),
                true
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dm-rua">Aggregate reports to</Label>
              <Input
                id="dm-rua"
                value={rua}
                onChange={(e) => setRua(e.target.value)}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dm-ruf">Forensic reports to</Label>
              <Input
                id="dm-ruf"
                value={ruf}
                onChange={(e) => setRuf(e.target.value)}
                className="font-mono text-xs"
                placeholder="optional"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dm-adkim">DKIM alignment</Label>
              <Select
                value={cfg.adkim}
                onValueChange={(v) => setCfg({ ...cfg, adkim: v as "r" | "s" })}
              >
                <SelectTrigger id="dm-adkim">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="r">Relaxed</SelectItem>
                  <SelectItem value="s">Strict</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dm-aspf">SPF alignment</Label>
              <Select
                value={cfg.aspf}
                onValueChange={(v) => setCfg({ ...cfg, aspf: v as "r" | "s" })}
              >
                <SelectTrigger id="dm-aspf">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="r">Relaxed</SelectItem>
                  <SelectItem value="s">Strict</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <Label htmlFor="dm-pct">Apply to</Label>
              <span className="font-mono text-xs">{cfg.pct}%</span>
            </div>
            <Slider
              id="dm-pct"
              value={[cfg.pct ?? 100]}
              min={0}
              max={100}
              step={5}
              onValueChange={([v]) => setCfg({ ...cfg, pct: v })}
            />
          </div>
          <RecordBox host="_dmarc" value={record} />
          <FindingList items={toFindings(builtParse.issues)} />
        </CardContent>
      </Card>
      <Card className="min-w-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Check a DMARC record</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          <Textarea
            aria-label="DMARC record to check"
            value={check}
            onChange={(e) => setCheck(e.target.value)}
            className="min-h-[90px] font-mono text-xs"
            spellCheck={false}
          />
          <ul className="divide-y rounded-md border text-sm">
            {checked.tags.map((t, i) => (
              <li
                key={`${i}-${t.tag}`}
                className="grid grid-cols-[60px_minmax(0,1fr)_minmax(0,1.3fr)] gap-3 p-2"
              >
                <code className="font-mono font-medium">{t.tag}</code>
                <code className="font-mono break-all">{t.value}</code>
                <span className="text-muted-foreground text-xs">
                  {t.meaning}
                </span>
              </li>
            ))}
          </ul>
          <FindingList items={toFindings(checked.issues)} />
        </CardContent>
      </Card>
    </div>
  )
}

export function SpfDmarcBuilder() {
  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "COPY_READY"])
  return (
    <ToolLayout
      title="SPF & DMARC Record Builder"
      description="Generate SPF and DMARC DNS TXT records for common email providers, count SPF DNS lookups against the limit of 10, and check existing records for syntax and policy mistakes"
    >
      <div className="space-y-6">
        <Tabs defaultValue="spf">
          <TabsList>
            <TabsTrigger value="spf">SPF</TabsTrigger>
            <TabsTrigger value="dmarc">DMARC</TabsTrigger>
          </TabsList>
          <TabsContent value="spf" className="mt-4">
            <SpfPanel />
          </TabsContent>
          <TabsContent value="dmarc" className="mt-4">
            <DmarcPanel />
          </TabsContent>
        </Tabs>
        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

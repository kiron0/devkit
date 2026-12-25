"use client"

import { useMemo, useState, type ReactNode } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  aggregateNetworks,
  allocateSubnets,
  findOverlaps,
  formatNetwork,
  parseNetwork,
  parseSubnetRequests,
  splitNetwork,
  summarizeNetwork,
  type IpNetwork,
} from "@/lib/tools/subnet"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import {
  errorMessage,
  ErrorNote,
  WarningList,
} from "@/components/tools/shared/tool-panels"

const SAMPLES = ["192.168.10.0/24", "10.0.0.0/8", "2001:db8::/48"]
const SHOWN_SUBNETS = 256

function attempt<T>(run: () => T): { value: T | null; error: string } {
  try {
    return { value: run(), error: "" }
  } catch (err) {
    return { value: null, error: errorMessage(err, "Invalid input") }
  }
}

function formatCount(value: bigint): string {
  return value < BigInt("1000000000000000")
    ? value.toLocaleString("en-US")
    : `2^${value.toString(2).length - 1}`
}

function SubnetTable({
  rows,
}: {
  rows: Array<{ label?: string; subnet: IpNetwork; note?: ReactNode }>
}) {
  const hasLabels = rows.some((row) => row.label)
  return (
    <div className="max-h-[460px] overflow-auto rounded-md border">
      <table className="w-full text-sm">
        <thead className="bg-card text-muted-foreground sticky top-0 text-left text-xs">
          <tr className="border-b">
            {hasLabels && <th className="px-3 py-2 font-normal">Name</th>}
            <th className="px-3 py-2 font-normal">Subnet</th>
            <th className="px-3 py-2 font-normal">Usable range</th>
            <th className="px-3 py-2 text-right font-normal">Hosts</th>
          </tr>
        </thead>
        <tbody className="font-mono text-xs">
          {rows.map(({ label, subnet, note }) => {
            const summary = summarizeNetwork(subnet)
            return (
              <tr
                key={`${label}-${summary.cidr}`}
                className="border-b last:border-b-0"
              >
                {hasLabels && (
                  <td className="px-3 py-2 font-sans">
                    {label}
                    {note}
                  </td>
                )}
                <td className="px-3 py-2 whitespace-nowrap">{summary.cidr}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {summary.firstHost} – {summary.lastHost}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatCount(summary.usableHosts)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function SubnetCalculator() {
  const [input, setInput] = useState(SAMPLES[0])
  const [prefix, setPrefix] = useState("26")
  const [requests, setRequests] = useState("Office 100\nServers 40\nLink 2")
  const [list, setList] = useState(
    "10.0.0.0/25\n10.0.0.128/25\n10.0.1.0/24\n10.0.1.64/26"
  )

  const parsed = useMemo(() => attempt(() => parseNetwork(input)), [input])
  const network = parsed.value
  const summary = network ? summarizeNetwork(network) : null

  const split = useMemo(
    () =>
      network
        ? attempt(() => splitNetwork(network, Number(prefix), SHOWN_SUBNETS))
        : null,
    [network, prefix]
  )
  const plan = useMemo(
    () =>
      network && requests.trim()
        ? attempt(() => allocateSubnets(network, parseSubnetRequests(requests)))
        : null,
    [network, requests]
  )
  const merged = useMemo(
    () =>
      attempt(() => {
        const networks = list
          .split(/[\n,]+/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map(parseNetwork)
        return {
          result: aggregateNetworks(networks).map(formatNetwork),
          overlaps: findOverlaps(networks),
        }
      }),
    [list]
  )

  const chooseSample = (sample: string) => {
    setInput(sample)
    setPrefix(
      sample.includes(":") ? "52" : String(Number(sample.split("/")[1]) + 2)
    )
  }

  const facts = summary
    ? [
        ["Network", summary.cidr],
        ["Netmask", summary.netmask],
        ["Wildcard", summary.wildcard],
        ["First host", summary.firstHost],
        ["Last host", summary.lastHost],
        ["Broadcast", summary.broadcast],
        ["Usable hosts", formatCount(summary.usableHosts)],
        ["Total addresses", formatCount(summary.totalAddresses)],
        ["Scope", summary.scope],
      ].filter((fact): fact is [string, string] => fact[1] !== null)
    : []

  return (
    <ToolLayout
      title="Subnet Calculator"
      description="Inspect an IPv4 or IPv6 network, split it, plan subnets by host count, and merge or check CIDR lists for overlaps"
    >
      <div className="space-y-6">
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Network</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1 basis-64 space-y-1.5">
                <Label htmlFor="subnet-network">
                  CIDR, or address and netmask
                </Label>
                <Input
                  id="subnet-network"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="font-mono"
                  spellCheck={false}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLES.map((sample) => (
                  <Button
                    key={sample}
                    size="sm"
                    variant="outline"
                    className="font-mono"
                    onClick={() => chooseSample(sample)}
                  >
                    {sample}
                  </Button>
                ))}
              </div>
            </div>
            {parsed.error && <ErrorNote>{parsed.error}</ErrorNote>}
            {facts.length > 0 && (
              <dl className="grid grid-cols-1 gap-x-8 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {facts.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex min-w-0 items-baseline justify-between gap-3 border-b py-2"
                  >
                    <dt className="text-muted-foreground shrink-0">{label}</dt>
                    <dd className="text-right font-mono text-xs break-all">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="split">
          <TabsList>
            <TabsTrigger value="split">Split</TabsTrigger>
            <TabsTrigger value="plan">Plan by hosts</TabsTrigger>
            <TabsTrigger value="merge">Merge list</TabsTrigger>
          </TabsList>

          <TabsContent value="split" className="space-y-4 pt-2">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="subnet-prefix">New prefix length</Label>
                <Input
                  id="subnet-prefix"
                  type="number"
                  min={network?.prefix ?? 0}
                  max={network?.bits ?? 128}
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  className="w-32 font-mono"
                />
              </div>
              <CopyButton
                showText
                title="Copy subnets"
                text={split?.value?.subnets.map(formatNetwork).join("\n") ?? ""}
              />
            </div>
            {split?.error && <ErrorNote>{split.error}</ErrorNote>}
            {split?.value && (
              <>
                <p className="text-muted-foreground text-sm">
                  {formatCount(split.value.total)}{" "}
                  {split.value.total === BigInt(1) ? "subnet" : "subnets"}
                  {split.value.total > BigInt(SHOWN_SUBNETS) &&
                    `, showing the first ${SHOWN_SUBNETS}`}
                </p>
                <SubnetTable
                  rows={split.value.subnets.map((subnet) => ({ subnet }))}
                />
              </>
            )}
          </TabsContent>

          <TabsContent value="plan" className="space-y-4 pt-2">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
              <div className="space-y-1.5">
                <Label htmlFor="subnet-requests">
                  Name and hosts, one per line
                </Label>
                <Textarea
                  id="subnet-requests"
                  value={requests}
                  onChange={(e) => setRequests(e.target.value)}
                  className="min-h-[160px] font-mono text-sm"
                  spellCheck={false}
                />
              </div>
              <div className="min-w-0 space-y-3">
                {plan?.error && <ErrorNote>{plan.error}</ErrorNote>}
                {plan?.value && (
                  <>
                    <SubnetTable
                      rows={plan.value.allocations.map((item) => ({
                        label: item.name,
                        subnet: item.subnet,
                        note: (
                          <span className="text-muted-foreground">
                            {" "}
                            · needs {item.hosts.toLocaleString("en-US")}
                          </span>
                        ),
                      }))}
                    />
                    <p className="text-muted-foreground text-sm">
                      {formatCount(plan.value.free)} addresses left over
                    </p>
                  </>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="merge" className="space-y-4 pt-2">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="subnet-list">Networks, one per line</Label>
                <Textarea
                  id="subnet-list"
                  value={list}
                  onChange={(e) => setList(e.target.value)}
                  className="min-h-[200px] font-mono text-sm"
                  spellCheck={false}
                />
              </div>
              <div className="min-w-0 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Smallest list</span>
                  <CopyButton
                    title="Copy merged networks"
                    text={merged.value?.result.join("\n") ?? ""}
                  />
                </div>
                {merged.error && <ErrorNote>{merged.error}</ErrorNote>}
                {merged.value && (
                  <>
                    <pre className="bg-muted/50 min-h-[60px] overflow-auto rounded-md border p-3 font-mono text-sm">
                      {merged.value.result.join("\n")}
                    </pre>
                    <WarningList
                      items={merged.value.overlaps
                        .slice(0, 20)
                        .map(
                          ({ outer, inner }) =>
                            `${formatNetwork(outer)} already covers ${formatNetwork(inner)}`
                        )}
                    />
                  </>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}

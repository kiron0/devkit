"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  AI_CRAWLERS,
  buildRobotsTxt,
  checkRobotsAccess,
  parseRobotsTxt,
  type RobotsGroup,
} from "@/lib/tools/web-generators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { CheckCircle, Plus, Trash2, XCircle } from "@/components/icons"
import {
  CodeOutputCard,
  WarningList,
} from "@/components/tools/shared/tool-panels"

interface EditableGroup {
  id: number
  agents: string
  allow: string
  disallow: string
  crawlDelay: string
}

const lines = (s: string) => s.split(/\r?\n/)

const DEFAULT_GROUPS: EditableGroup[] = [
  {
    id: 1,
    agents: "*",
    allow: "",
    disallow: "/admin\n/api/\n/*?sessionid=",
    crawlDelay: "",
  },
]

export function RobotsTxtGenerator() {
  const [groups, setGroups] = useState<EditableGroup[]>(DEFAULT_GROUPS)
  const [sitemaps, setSitemaps] = useState("https://example.com/sitemap.xml")
  const [nextId, setNextId] = useState(2)
  const [testText, setTestText] = useState("")
  const [testAgent, setTestAgent] = useState("Googlebot")
  const [testUrl, setTestUrl] = useState("/admin/settings")

  const robotsTxt = useMemo(
    () =>
      buildRobotsTxt({
        groups: groups.map<RobotsGroup>((g) => ({
          userAgents: lines(g.agents),
          allow: lines(g.allow),
          disallow: lines(g.disallow),
          crawlDelay: Number(g.crawlDelay) || null,
        })),
        sitemaps: lines(sitemaps),
      }),
    [groups, sitemaps]
  )

  const testSource = testText.trim() ? testText : robotsTxt
  const parsed = useMemo(() => parseRobotsTxt(testSource), [testSource])
  const decision = useMemo(
    () => checkRobotsAccess(parsed, testAgent, testUrl),
    [parsed, testAgent, testUrl]
  )

  const update = (id: number, patch: Partial<EditableGroup>) =>
    setGroups((gs) => gs.map((g) => (g.id === id ? { ...g, ...patch } : g)))

  const addGroup = (group: Omit<EditableGroup, "id">) => {
    setGroups((gs) => [...gs, { ...group, id: nextId }])
    setNextId((n) => n + 1)
  }

  const replaceWith = (disallow: string) => {
    setGroups([
      { id: nextId, agents: "*", allow: "", disallow, crawlDelay: "" },
    ])
    setNextId((n) => n + 1)
  }

  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])

  return (
    <ToolLayout
      title="robots.txt Generator & Tester"
      description="Build robots.txt rules per user agent, block AI crawlers in one click, and test any URL with Google's longest-match, wildcard, and $ anchor semantics"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            variant="outline"
            onClick={() =>
              addGroup({
                agents: AI_CRAWLERS.join("\n"),
                allow: "",
                disallow: "/",
                crawlDelay: "",
              })
            }
          >
            <Plus className="h-4 w-4" />
            Block AI crawlers
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              addGroup({ agents: "", allow: "", disallow: "", crawlDelay: "" })
            }
          >
            <Plus className="h-4 w-4" />
            Add group
          </Button>
          <Button variant="outline" onClick={() => replaceWith("/")}>
            Block everything
          </Button>
          <Button variant="outline" onClick={() => replaceWith("")}>
            Allow everything
          </Button>
        </ToolControls>

        <Tabs defaultValue="build">
          <TabsList>
            <TabsTrigger value="build">Build</TabsTrigger>
            <TabsTrigger value="test">Test a URL</TabsTrigger>
          </TabsList>
          <TabsContent
            value="build"
            className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2"
          >
            <div className="min-w-0 space-y-4">
              {groups.map((g, idx) => (
                <Card key={g.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">
                        Group {idx + 1}
                      </CardTitle>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setGroups((gs) => gs.filter((x) => x.id !== g.id))
                        }
                        aria-label={`Remove group ${idx + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-3 pt-0 sm:grid-cols-3">
                    {(
                      [
                        ["agents", "User agents"],
                        ["allow", "Allow"],
                        ["disallow", "Disallow"],
                      ] as const
                    ).map(([field, label]) => (
                      <div key={field} className="space-y-1.5">
                        <Label htmlFor={`rb-${g.id}-${field}`}>{label}</Label>
                        <Textarea
                          id={`rb-${g.id}-${field}`}
                          value={g[field]}
                          onChange={(e) =>
                            update(g.id, { [field]: e.target.value })
                          }
                          className="min-h-[96px] font-mono text-xs"
                          placeholder={field === "agents" ? "*" : "/path"}
                          spellCheck={false}
                        />
                      </div>
                    ))}
                    <div className="space-y-1.5 sm:col-span-3">
                      <Label htmlFor={`rb-${g.id}-delay`}>
                        Crawl-delay (seconds, ignored by Google)
                      </Label>
                      <Input
                        id={`rb-${g.id}-delay`}
                        type="number"
                        min={0}
                        value={g.crawlDelay}
                        onChange={(e) =>
                          update(g.id, { crawlDelay: e.target.value })
                        }
                        className="w-32"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Card>
                <CardContent className="space-y-1.5 pt-6">
                  <Label htmlFor="rb-sitemaps">Sitemap URLs</Label>
                  <Textarea
                    id="rb-sitemaps"
                    value={sitemaps}
                    onChange={(e) => setSitemaps(e.target.value)}
                    className="min-h-[72px] font-mono text-xs"
                  />
                </CardContent>
              </Card>
            </div>
            <CodeOutputCard
              title="robots.txt"
              code={robotsTxt}
              filename="robots.txt"
              minHeightClass="min-h-[320px]"
            />
          </TabsContent>
          <TabsContent
            value="test"
            className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2"
          >
            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">robots.txt to test</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <Textarea
                  aria-label="robots.txt to test"
                  value={testText}
                  onChange={(e) => setTestText(e.target.value)}
                  placeholder={robotsTxt}
                  className="min-h-[280px] font-mono text-xs"
                  spellCheck={false}
                />
                <p className="text-muted-foreground text-xs">
                  Leave empty to test the file built on the Build tab.
                </p>
                <WarningList items={parsed.warnings} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <div className="space-y-1.5">
                  <Label htmlFor="rb-ua">User agent</Label>
                  <Input
                    id="rb-ua"
                    value={testAgent}
                    onChange={(e) => setTestAgent(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rb-url">URL or path</Label>
                  <Input
                    id="rb-url"
                    value={testUrl}
                    onChange={(e) => setTestUrl(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div
                  className={`flex items-center gap-2 rounded-md border p-4 text-lg font-medium ${
                    decision.allowed
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
                  }`}
                  aria-live="polite"
                >
                  {decision.allowed ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <XCircle className="h-5 w-5" />
                  )}
                  {decision.allowed ? "Allowed" : "Blocked"}
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Matched group</dt>
                    <dd className="font-mono">
                      {decision.matchedAgent ?? "none (allowed by default)"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Deciding rule</dt>
                    <dd className="font-mono break-all">
                      {decision.rule ? (
                        <Badge variant="outline">
                          {decision.rule.type === "allow"
                            ? "Allow"
                            : "Disallow"}
                          : {decision.rule.pattern}
                        </Badge>
                      ) : (
                        "no matching rule"
                      )}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

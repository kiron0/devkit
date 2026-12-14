"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { dockerRunToCompose } from "@/lib/tools/docker-compose"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"
import {
  CodeOutputCard,
  ErrorNote,
  WarningList,
} from "@/components/tools/shared/tool-panels"

const SAMPLE = `docker run -d --name postgres \\
  -e POSTGRES_USER=app -e POSTGRES_PASSWORD=secret \\
  -v pgdata:/var/lib/postgresql/data \\
  -p 5432:5432 --restart unless-stopped \\
  --health-cmd "pg_isready -U app" --health-interval 10s \\
  postgres:17

docker run -d --name api --network backend \\
  -p 8080:3000 --env-file .env -m 512m --cpus 1.5 \\
  ghcr.io/acme/api:2.4 node server.js --port 3000`

export function DockerRunToCompose() {
  const [input, setInput] = useState(SAMPLE)

  const { yaml, warnings, error, count } = useMemo(() => {
    if (!input.trim())
      return { yaml: "", warnings: [] as string[], error: "", count: 0 }
    try {
      const r = dockerRunToCompose(input)
      return {
        yaml: r.yaml,
        warnings: r.warnings,
        error: "",
        count: Object.keys(r.services).length,
      }
    } catch (err) {
      return {
        yaml: "",
        warnings: [] as string[],
        error: err instanceof Error ? err.message : "Conversion failed",
        count: 0,
      }
    }
  }, [input])

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Docker Run to Compose"
      description="Convert one or more docker run commands into a docker-compose.yml with ports, volumes, environment, networks, health checks, limits, and logging"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE)}>
            <FileText className="h-4 w-4" />
            Sample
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">docker run commands</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                aria-label="docker run commands"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[360px] font-mono text-sm"
                spellCheck={false}
              />
              <p className="text-muted-foreground text-xs">
                One command per line. Backslash continuations, quotes, and && or
                ; separators are understood.
              </p>
              {error && <ErrorNote>{error}</ErrorNote>}
            </CardContent>
          </Card>
          <div className="min-w-0 space-y-3">
            <CodeOutputCard
              title={
                count
                  ? `docker-compose.yml · ${count} service${count === 1 ? "" : "s"}`
                  : "docker-compose.yml"
              }
              code={yaml}
              language="yaml"
              filename="docker-compose.yml"
              mime="application/yaml"
              minHeightClass="min-h-[360px]"
            />
            <WarningList items={warnings} />
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}

import { Route } from "next"
import Link from "next/link"
import { getReadyTools, getToolById } from "@/utils"

import { ToolIcon } from "@/components/common"
import { ArrowRight } from "@/components/icons"

const FEATURED = [
  "image-compressor",
  "photo-editor",
  "json-formatter",
  "regex-tester",
  "curl-converter",
  "pdf-merger",
]

export function FeaturedTools() {
  const featuredTools = FEATURED.map((id) => getToolById(id)!)
  const readyCount = getReadyTools().length

  return (
    <section
      id="featured-tools"
      className="border-border border-t py-20 sm:py-28"
    >
      <div className="max-w-page mx-auto px-6">
        <div
          data-reveal
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div className="max-w-xl">
            <h2 className="text-foreground text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[2.25rem]">
              Good ones to start with
            </h2>
            <p className="text-muted-foreground mt-3 text-base leading-relaxed">
              Six of the {readyCount} tools, for everyday jobs
            </p>
          </div>

          <Link
            href="/tools"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-150"
          >
            <span>View all {readyCount} tools</span>
            <ArrowRight className="size-4 stroke-[1.5]" />
          </Link>
        </div>

        <div
          data-reveal="list"
          className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {featuredTools.map((tool) => (
            <Link
              key={tool.id}
              href={tool.path as Route}
              className="group border-border bg-card hover:border-foreground/20 flex flex-col justify-between rounded-[12px] border p-6 transition-colors duration-150"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="border-border bg-secondary/70 flex size-9 items-center justify-center rounded-[8px] border">
                    <ToolIcon
                      toolId={tool.id}
                      category={tool.category}
                      className="text-foreground size-4"
                    />
                  </div>
                  <span className="text-subtle-foreground font-mono text-xs">
                    {tool.category}
                  </span>
                </div>

                <h3 className="text-foreground mt-5 text-[0.9375rem] font-medium">
                  {tool.title}
                </h3>
                <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                  {tool.description}
                </p>
              </div>

              <div className="text-muted-foreground group-hover:text-foreground mt-6 inline-flex items-center gap-1.5 text-sm transition-colors duration-150">
                <span>Open tool</span>
                <ArrowRight className="size-3.5 stroke-[1.5]" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

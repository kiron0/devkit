"use client"

import * as React from "react"
import { Route } from "next"
import Link from "next/link"
import { getToolStats, isToolCompleted, TOOL_CATEGORIES, TOOLS } from "@/utils"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CategoryIcon, Kbd, ToolIcon } from "@/components/common"
import { ArrowRight, Braces, Lock, Regex, Search, X } from "@/components/icons"

type StatusFilter = "ready" | "all" | "planned"

export function Tools() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(
    null
  )
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("ready")
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const stats = React.useMemo(() => getToolStats(), [])

  const statusScopedTools = React.useMemo(() => {
    if (statusFilter === "ready") {
      return TOOLS.filter((tool) => isToolCompleted(tool))
    }
    if (statusFilter === "planned") {
      return TOOLS.filter((tool) => !isToolCompleted(tool))
    }
    return TOOLS
  }, [statusFilter])

  const categoriesForStatus = React.useMemo(() => {
    const present = new Set(statusScopedTools.map((tool) => tool.category))
    return TOOL_CATEGORIES.filter((cat) => present.has(cat))
  }, [statusScopedTools])

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {}
    for (const tool of statusScopedTools) {
      counts[tool.category] = (counts[tool.category] ?? 0) + 1
    }
    return counts
  }, [statusScopedTools])

  const activeCategory =
    selectedCategory &&
    categoriesForStatus.includes(
      selectedCategory as (typeof TOOL_CATEGORIES)[number]
    )
      ? selectedCategory
      : null

  const filteredTools = React.useMemo(() => {
    let filtered = statusScopedTools

    if (activeCategory) {
      filtered = filtered.filter((tool) => tool.category === activeCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (tool) =>
          tool.title.toLowerCase().includes(query) ||
          tool.description.toLowerCase().includes(query) ||
          tool.category.toLowerCase().includes(query) ||
          tool.id.toLowerCase().includes(query)
      )
    }

    return filtered
  }, [statusScopedTools, searchQuery, activeCategory])

  const toolsByCategory = React.useMemo(() => {
    const grouped: Record<string, typeof TOOLS> = {}

    filteredTools.forEach((tool) => {
      if (!grouped[tool.category]) {
        grouped[tool.category] = []
      }
      grouped[tool.category].push(tool)
    })

    Object.keys(grouped).forEach((category) => {
      grouped[category].sort((a, b) => a.title.localeCompare(b.title))
    })

    return grouped
  }, [filteredTools])

  const availableCategories = React.useMemo(() => {
    return Array.from(new Set(filteredTools.map((tool) => tool.category)))
  }, [filteredTools])

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedCategory(null)
  }

  return (
    <div className="max-w-tool mx-auto w-full">
      <div className="border-border border-b px-6 py-6 md:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-foreground text-2xl leading-[1.15] font-medium tracking-[-0.02em] md:text-[1.75rem]">
              Workbench
            </h1>
            <p className="text-muted-foreground mt-1.5 text-sm">
              Pick a tool, or press ⌘K or Ctrl+K to find one from any page
            </p>
          </div>

          <div className="text-subtle-foreground flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums">
            <span>
              <span className="text-brand font-medium">{stats.readyTools}</span>{" "}
              ready
            </span>
            {stats.plannedTools > 0 && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span>{stats.plannedTools} planned</span>
              </>
            )}
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>{categoriesForStatus.length} categories</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 px-6 pt-6 md:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="text-subtle-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2 stroke-[1.5]"
              aria-hidden="true"
            />
            <Input
              ref={searchInputRef}
              type="text"
              placeholder="Search"
              aria-label="Search tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 pr-10 pl-9 text-sm"
            />
            {searchQuery ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSearchQuery("")}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1.5 size-7 -translate-y-1/2"
                aria-label="Clear search"
              >
                <X className="size-3.5 stroke-[1.5]" />
              </Button>
            ) : (
              <span className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 sm:inline-flex">
                <Kbd>/</Kbd>
              </span>
            )}
          </div>

          {stats.plannedTools > 0 && (
            <div
              className="bg-secondary/70 border-border inline-flex w-fit items-center gap-0.5 rounded-[8px] border p-0.5"
              role="tablist"
              aria-label="Utility status"
            >
              {(
                [
                  { id: "ready", label: "Ready", count: stats.readyTools },
                  { id: "all", label: "All", count: stats.totalTools },
                  {
                    id: "planned",
                    label: "Planned",
                    count: stats.plannedTools,
                  },
                ] as const
              ).map((tab) => (
                <Button
                  variant="bare"
                  size="bare"
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] px-3 text-xs font-medium transition-colors duration-150",
                    statusFilter === tab.id
                      ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="text-subtle-foreground font-mono text-[0.6875rem] tabular-nums">
                    {tab.count}
                  </span>
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="-mx-6 flex gap-1.5 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          <Button
            variant="bare"
            size="bare"
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={cn(
              "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 pointer-coarse:h-11",
              activeCategory === null
                ? "border-foreground/20 bg-secondary text-foreground"
                : "border-border text-muted-foreground hover:text-foreground bg-transparent"
            )}
          >
            <span>All categories</span>
            <span className="text-subtle-foreground font-mono text-[0.6875rem] tabular-nums">
              {statusScopedTools.length}
            </span>
          </Button>
          {categoriesForStatus.map((category) => (
            <Button
              variant="bare"
              size="bare"
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 pointer-coarse:h-11",
                activeCategory === category
                  ? "border-foreground/20 bg-secondary text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground bg-transparent"
              )}
            >
              <CategoryIcon
                category={category}
                className="text-subtle-foreground size-3.5"
              />
              <span>{category}</span>
              <span className="text-subtle-foreground font-mono text-[0.6875rem] tabular-nums">
                {categoryCounts[category] ?? 0}
              </span>
            </Button>
          ))}
        </div>

        {(searchQuery || selectedCategory) && (
          <div className="text-subtle-foreground flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
            <span>
              {filteredTools.length}{" "}
              {filteredTools.length === 1 ? "utility" : "utilities"}
            </span>
            {selectedCategory && <span>in {selectedCategory}</span>}
            {searchQuery && <span>matching &ldquo;{searchQuery}&rdquo;</span>}
            <Button
              variant="bare"
              size="bare"
              type="button"
              onClick={clearFilters}
              className="text-muted-foreground hover:text-foreground ml-1 cursor-pointer underline underline-offset-4"
            >
              Reset
            </Button>
          </div>
        )}
      </div>

      <div className="px-6 py-8 md:px-8">
        {filteredTools.length > 0 ? (
          searchQuery ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => {
                const ready = isToolCompleted(tool)
                return (
                  <Link
                    key={tool.id}
                    href={tool.path as Route}
                    className={cn(
                      "group border-border bg-card hover:border-foreground/20 flex flex-col justify-between rounded-[12px] border p-4 transition-colors duration-150 sm:p-5",
                      !ready && "opacity-75"
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="border-border bg-secondary/70 flex size-8 items-center justify-center rounded-[8px] border">
                          <ToolIcon
                            toolId={tool.id}
                            category={tool.category}
                            className={
                              ready
                                ? "text-foreground size-4"
                                : "text-subtle-foreground size-4"
                            }
                          />
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[0.6875rem]">
                          {!ready && (
                            <span className="border-border text-subtle-foreground rounded-[5px] border px-1.5 py-0.5">
                              Planned
                            </span>
                          )}
                          <span className="text-subtle-foreground">
                            {tool.category}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-foreground mt-3 text-[0.9375rem] font-medium sm:mt-4">
                        {tool.title}
                      </h3>
                      <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                        {tool.description}
                      </p>
                    </div>

                    <div className="text-muted-foreground group-hover:text-foreground mt-5 hidden items-center gap-1.5 text-xs font-medium transition-colors duration-150 sm:inline-flex">
                      <span>{ready ? "Open tool" : "View status"}</span>
                      <ArrowRight className="size-3.5 stroke-[1.5]" />
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="space-y-12">
              {availableCategories.map((category: string) => {
                const categoryTools = toolsByCategory[category]
                return (
                  <section key={category} data-reveal className="space-y-4">
                    <div className="border-border flex items-center justify-between border-b pb-3">
                      <h2 className="text-foreground flex items-center gap-2.5 text-base font-medium">
                        <CategoryIcon
                          category={category}
                          className="text-subtle-foreground size-4"
                        />
                        <span>{category}</span>
                      </h2>
                      <span className="text-subtle-foreground font-mono text-xs tabular-nums">
                        {categoryTools.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {categoryTools.map((tool) => {
                        const ready = isToolCompleted(tool)
                        return (
                          <Link
                            key={tool.id}
                            href={tool.path as Route}
                            className={cn(
                              "group border-border bg-card hover:border-foreground/20 flex flex-col justify-between rounded-[12px] border p-4 transition-colors duration-150 sm:p-5",
                              !ready && "opacity-75"
                            )}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="border-border bg-secondary/70 flex size-8 items-center justify-center rounded-[8px] border">
                                  <ToolIcon
                                    toolId={tool.id}
                                    category={tool.category}
                                    className={
                                      ready
                                        ? "text-foreground size-4"
                                        : "text-subtle-foreground size-4"
                                    }
                                  />
                                </div>
                                {!ready && (
                                  <span className="border-border text-subtle-foreground rounded-[5px] border px-1.5 py-0.5 font-mono text-[0.6875rem]">
                                    Planned
                                  </span>
                                )}
                              </div>

                              <h3 className="text-foreground mt-3 text-[0.9375rem] font-medium sm:mt-4">
                                {tool.title}
                              </h3>
                              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                                {tool.description}
                              </p>
                            </div>

                            <div className="text-muted-foreground group-hover:text-foreground mt-5 hidden items-center gap-1.5 text-xs font-medium transition-colors duration-150 sm:inline-flex">
                              <span>{ready ? "Open tool" : "View status"}</span>
                              <ArrowRight className="size-3.5 stroke-[1.5]" />
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </div>
          )
        ) : (
          <div className="border-border bg-card mx-auto max-w-md rounded-[12px] border p-8 text-center">
            <div className="border-border bg-secondary mx-auto flex size-10 items-center justify-center rounded-[8px] border">
              <Search className="text-subtle-foreground size-4 stroke-[1.5]" />
            </div>
            <h2 className="text-foreground mt-4 text-base font-medium">
              No matching utilities
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Adjust your search query or switch to All tools
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="mt-5"
            >
              Reset filters
            </Button>
          </div>
        )}

        <div className="border-border bg-card mt-12 flex flex-col justify-between gap-4 rounded-[12px] border p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-foreground text-sm font-medium">
              Common starting points
            </h2>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Tools that fit almost any project
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/tools/regex-tester">
                <Regex className="size-3.5 stroke-[1.5]" />
                Regex tester
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/tools/json-formatter">
                <Braces className="size-3.5 stroke-[1.5]" />
                JSON formatter
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/tools/password-generator">
                <Lock className="size-3.5 stroke-[1.5]" />
                Password generator
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

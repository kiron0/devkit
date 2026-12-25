"use client"

import * as React from "react"
import { Route } from "next"
import { getPlannedTools, getReadyTools, type Tool } from "@/utils"
import { useRouter } from "nextjs-toploader/app"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/common/kbd"
import { ToolIcon } from "@/components/common/tool-icon"
import { ArrowRight, Search } from "@/components/icons"

interface CommandMenuContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}

const CommandMenuContext = React.createContext<CommandMenuContextValue | null>(
  null
)

export function useCommandMenu() {
  const ctx = React.useContext(CommandMenuContext)
  if (!ctx) {
    throw new Error("useCommandMenu must be used inside CommandMenuProvider")
  }
  return ctx
}

export function CommandMenuProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)

  const toggle = React.useCallback(() => {
    setOpen((prev) => !prev)
  }, [])

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
        return
      }

      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !open) {
        const target = e.target as HTMLElement | null
        const tag = target?.tagName
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target?.isContentEditable
        ) {
          return
        }
        e.preventDefault()
        setOpen(true)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open])

  return (
    <CommandMenuContext.Provider value={{ open, setOpen, toggle }}>
      {children}
      <CommandMenuDialog open={open} onOpenChange={setOpen} />
    </CommandMenuContext.Provider>
  )
}

function CommandMenuDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  const readyTools = React.useMemo(() => getReadyTools(), [])
  const plannedTools = React.useMemo(() => getPlannedTools(), [])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchTool = (tool: Tool) =>
      !q ||
      tool.title.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q) ||
      tool.id.toLowerCase().includes(q)

    const ready = readyTools.filter(matchTool)
    const planned = q ? plannedTools.filter(matchTool).slice(0, 12) : []
    return {
      ready,
      planned,
      flat: [
        ...ready.map((tool) => ({ tool, isPlanned: false })),
        ...planned.map((tool) => ({ tool, isPlanned: true })),
      ],
    }
  }, [query, readyTools, plannedTools])

  React.useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setQuery("")
        setActiveIndex(0)
      }
      onOpenChange(nextOpen)
    },
    [onOpenChange]
  )

  const navigateTo = React.useCallback(
    (path: string) => {
      onOpenChange(false)
      router.push(path as Route)
    },
    [onOpenChange, router]
  )

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const total = filtered.flat.length
    if (total === 0) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % total)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((prev) => (prev - 1 + total) % total)
    } else if (e.key === "Enter") {
      e.preventDefault()
      const selected = filtered.flat[activeIndex]
      if (selected) {
        navigateTo(selected.tool.path)
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        side="top"
        onKeyDown={handleKeyDown}
        className="border-border bg-card top-[14%] max-w-xl gap-0 overflow-hidden rounded-[14px] p-0 shadow-[0_16px_48px_rgba(0,0,0,0.28)] sm:top-[18%] sm:translate-y-0 sm:rounded-[14px]"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Jump to utility</DialogTitle>
          <DialogDescription>
            Search ready and planned DevKit utilities
          </DialogDescription>
        </DialogHeader>

        <div className="border-border flex h-12 items-center gap-3 border-b pr-11 pl-4">
          <Search
            className="text-subtle-foreground size-4 shrink-0 stroke-[1.5]"
            aria-hidden="true"
          />
          <Input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder="Search utilities"
            aria-label="Search utilities"
            className="h-auto flex-1 border-0 bg-transparent px-0 py-0 text-sm shadow-none focus-visible:ring-0 dark:bg-transparent dark:shadow-none"
          />
          <Kbd>Esc</Kbd>
        </div>

        <div
          ref={listRef}
          className="max-h-[360px] overflow-y-auto p-2"
          role="listbox"
        >
          {filtered.flat.length === 0 ? (
            <div className="text-muted-foreground py-12 text-center text-sm">
              No utilities matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.ready.length > 0 && (
                <div>
                  <div className="text-subtle-foreground px-2.5 py-1.5 font-mono text-xs">
                    Ready ({filtered.ready.length})
                  </div>
                  <div className="space-y-0.5">
                    {filtered.ready.map((tool, index) => {
                      const isActive = activeIndex === index
                      return (
                        <Button
                          variant="bare"
                          size="bare"
                          key={tool.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => navigateTo(tool.path)}
                          className={cn(
                            "flex h-9 w-full items-center gap-3 rounded-[8px] px-2.5 text-left text-sm transition-colors duration-100",
                            isActive
                              ? "bg-accent text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <ToolIcon
                            toolId={tool.id}
                            category={tool.category}
                            className={
                              isActive ? "text-brand" : "text-subtle-foreground"
                            }
                          />
                          <span className="text-foreground truncate font-medium">
                            {tool.title}
                          </span>
                          <span className="text-subtle-foreground ml-auto hidden truncate font-mono text-xs sm:inline">
                            {tool.category}
                          </span>
                          {isActive && (
                            <ArrowRight
                              className="text-subtle-foreground size-3.5 shrink-0 stroke-[1.5]"
                              aria-hidden="true"
                            />
                          )}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              )}

              {filtered.planned.length > 0 && (
                <div>
                  <div className="text-subtle-foreground px-2.5 py-1.5 font-mono text-xs">
                    Planned ({filtered.planned.length})
                  </div>
                  <div className="space-y-0.5">
                    {filtered.planned.map((tool, idx) => {
                      const flatIndex = filtered.ready.length + idx
                      const isActive = activeIndex === flatIndex
                      return (
                        <Button
                          variant="bare"
                          size="bare"
                          key={tool.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={() => navigateTo(tool.path)}
                          className={cn(
                            "flex h-9 w-full items-center gap-3 rounded-[8px] px-2.5 text-left text-sm transition-colors duration-100",
                            isActive
                              ? "bg-accent text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <ToolIcon
                            toolId={tool.id}
                            category={tool.category}
                            className="text-subtle-foreground"
                          />
                          <span className="truncate">{tool.title}</span>
                          <span className="text-subtle-foreground ml-auto font-mono text-xs">
                            Planned
                          </span>
                        </Button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-border bg-secondary/40 text-subtle-foreground flex items-center justify-between border-t px-4 py-2 font-mono text-[0.6875rem]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>↵</Kbd> open
            </span>
          </div>
          <span>
            {`${readyTools.length} ready`}
            {plannedTools.length > 0 && ` · ${plannedTools.length} planned`}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}

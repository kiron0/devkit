"use client"

import * as React from "react"
import { Route } from "next"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Config } from "@/config"
import {
  getPlannedToolsGroupedByCategory,
  getReadyTools,
  getReadyToolsGroupedByCategory,
  getToolStats,
} from "@/utils"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { Kbd, Logo, ToolIcon, useCommandMenu } from "@/components/common"
import {
  ChevronDown,
  ChevronRight,
  GitHub,
  Home,
  LayoutGrid,
  Search,
} from "@/components/icons"

interface ToolsSidebarProps {
  selectedTool?: string | null
  onToolSelect: (toolId: string | null) => void
}

export function ToolsSidebar({
  selectedTool,
  onToolSelect,
}: ToolsSidebarProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  const { setOpen: setCommandOpen } = useCommandMenu()
  const pathname = usePathname()
  const [showPlanned, setShowPlanned] = React.useState(false)

  const isToolsPage = pathname === "/tools"

  const handleToolClick = (toolId: string | null) => {
    onToolSelect(toolId)
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const stats = React.useMemo(() => getToolStats(), [])
  const readyByCategory = React.useMemo(
    () => getReadyToolsGroupedByCategory(),
    []
  )
  const plannedByCategory = React.useMemo(
    () => getPlannedToolsGroupedByCategory(),
    []
  )
  const readyCount = React.useMemo(() => getReadyTools().length, [])

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="border-sidebar-border border-b p-0">
        <div className="flex h-14 items-center justify-between px-4">
          <Link
            href="/"
            onClick={() => handleToolClick(null)}
            className="flex items-center gap-2.5"
          >
            <Logo className="size-6" />
            <span className="text-sidebar-foreground text-[15px] font-medium tracking-[-0.01em]">
              {Config.title}
            </span>
          </Link>
          <span className="text-subtle-foreground font-mono text-xs tabular-nums">
            {readyCount} ready
          </span>
        </div>

        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="border-sidebar-border bg-card/70 dark:bg-secondary/50 text-subtle-foreground hover:text-sidebar-foreground hover:border-foreground/15 flex h-8 w-full items-center justify-between rounded-[8px] border px-2.5 text-sm transition-colors duration-150"
          >
            <span className="flex items-center gap-2">
              <Search className="size-3.5 stroke-[1.5]" aria-hidden="true" />
              <span className="text-[13px]">Search</span>
            </span>
            <Kbd>⌘K</Kbd>
          </button>
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-sidebar px-2 py-2">
        <SidebarGroup className="p-0 px-1">
          <SidebarGroupLabel className="text-subtle-foreground h-auto px-2 pt-2 pb-1.5 text-xs font-normal tracking-normal">
            Navigation
          </SidebarGroupLabel>
          <SidebarMenu className="gap-0.5">
            <SidebarMenuItem key="home">
              <SidebarMenuButton
                asChild
                tooltip="Home"
                className="text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground h-8 gap-2.5 rounded-[8px] px-2 transition-colors duration-150"
              >
                <Link href="/" onClick={() => handleToolClick(null)}>
                  <Home className="text-subtle-foreground size-4 shrink-0 stroke-[1.5]" />
                  <span className="text-sm">Home</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem key="tools">
              <SidebarMenuButton
                isActive={isToolsPage}
                onClick={() => handleToolClick("")}
                tooltip="All tools"
                className={cn(
                  "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground relative h-8 gap-2.5 rounded-[8px] px-2 transition-colors duration-150",
                  "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground data-[active=true]:font-medium data-[active=true]:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                )}
              >
                {isToolsPage && (
                  <span
                    className="bg-brand absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full"
                    aria-hidden="true"
                  />
                )}
                <LayoutGrid className="text-subtle-foreground size-4 shrink-0 stroke-[1.5]" />
                <span className="flex-1 text-sm">All tools</span>
                <span className="text-subtle-foreground font-mono text-xs tabular-nums">
                  {stats.readyTools}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <Separator className="bg-sidebar-border my-3" />

        {Object.entries(readyByCategory).map(([category, tools]) => (
          <SidebarGroup key={category} className="mt-4 p-0 px-1 first:mt-0">
            <SidebarGroupLabel className="text-subtle-foreground flex h-auto items-center justify-between px-2 pt-1 pb-1.5 text-xs font-normal tracking-normal">
              <span>{category}</span>
              <span className="font-mono text-[11px] tabular-nums">
                {tools.length}
              </span>
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {tools.map((tool) => {
                const isActive = selectedTool === tool.id
                return (
                  <SidebarMenuItem key={tool.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => handleToolClick(tool.id)}
                      tooltip={tool.title}
                      className={cn(
                        "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground relative h-8 gap-2.5 rounded-[8px] px-2 transition-colors duration-150",
                        "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground data-[active=true]:font-medium data-[active=true]:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                      )}
                    >
                      {isActive && (
                        <span
                          className="bg-brand absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full"
                          aria-hidden="true"
                        />
                      )}
                      <ToolIcon
                        toolId={tool.id}
                        category={tool.category}
                        className={
                          isActive ? "text-brand" : "text-subtle-foreground"
                        }
                      />
                      <span className="truncate text-sm">{tool.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}

        {stats.plannedTools > 0 && (
          <>
            <Separator className="bg-sidebar-border my-4" />

            <div className="px-1 pb-4">
              <button
                type="button"
                onClick={() => setShowPlanned((prev) => !prev)}
                className="text-subtle-foreground hover:text-sidebar-foreground flex h-8 w-full items-center justify-between rounded-[8px] px-2 text-xs transition-colors duration-150"
              >
                <span className="flex items-center gap-1.5">
                  {showPlanned ? (
                    <ChevronDown className="size-3.5 stroke-[1.5]" />
                  ) : (
                    <ChevronRight className="size-3.5 stroke-[1.5]" />
                  )}
                  <span>Planned utilities</span>
                </span>
                <span className="font-mono text-[11px] tabular-nums">
                  {stats.plannedTools}
                </span>
              </button>

              {showPlanned && (
                <div className="mt-2 space-y-3">
                  {Object.entries(plannedByCategory).map(
                    ([category, tools]) => (
                      <SidebarGroup key={category} className="p-0">
                        <SidebarGroupLabel className="text-subtle-foreground flex h-auto items-center justify-between px-2 pb-1 text-[11px] font-normal tracking-normal">
                          <span>{category}</span>
                          <span className="font-mono tabular-nums">
                            {tools.length}
                          </span>
                        </SidebarGroupLabel>
                        <SidebarMenu className="gap-0.5">
                          {tools.map((tool) => {
                            const isActive = selectedTool === tool.id
                            return (
                              <SidebarMenuItem key={tool.id}>
                                <SidebarMenuButton
                                  isActive={isActive}
                                  onClick={() => handleToolClick(tool.id)}
                                  tooltip={`${tool.title} (Planned)`}
                                  className="text-subtle-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground h-8 gap-2.5 rounded-[8px] px-2 transition-colors duration-150"
                                >
                                  <ToolIcon
                                    toolId={tool.id}
                                    category={tool.category}
                                    className="text-subtle-foreground"
                                  />
                                  <span className="truncate text-sm">
                                    {tool.title}
                                  </span>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            )
                          })}
                        </SidebarMenu>
                      </SidebarGroup>
                    )
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border border-t px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-subtle-foreground font-mono text-[11px] tabular-nums">
            {stats.readyTools} ready · Local
          </span>
          <Link
            href={Config.social.github as Route}
            target="_blank"
            rel="noopener noreferrer"
            className="text-subtle-foreground hover:text-sidebar-foreground transition-colors duration-150"
            aria-label="GitHub repository"
          >
            <GitHub className="size-4 stroke-[1.5]" />
          </Link>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

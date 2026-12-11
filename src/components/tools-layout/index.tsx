"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { getToolById, isToolCompleted } from "@/utils"
import { useRouter } from "nextjs-toploader/app"
import { LayoutGrid, Search } from "@/components/icons"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import {
  Kbd,
  ThemeSwitcher,
  ToolIcon,
  useCommandMenu,
} from "@/components/common"

import { ToolsSidebar } from "./tools-sidebar"

export function ToolsLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { setOpen: setCommandOpen } = useCommandMenu()
  const [selectedTool, setSelectedTool] = useState<string | null>(null)

  useEffect(() => {
    if (pathname) {
      const pathSegments = pathname.split("/")
      const toolFromPath = pathSegments[pathSegments.length - 1]

      if (
        toolFromPath &&
        toolFromPath !== "tools" &&
        getToolById(toolFromPath)
      ) {
        setSelectedTool(toolFromPath)
      } else if (toolFromPath === "tools") {
        setSelectedTool(null)
      }
    }
  }, [pathname])

  const handleToolSelect = (toolId: string | null) => {
    setSelectedTool(toolId)
    if (toolId === null) {
      return
    }
    if (toolId === "") {
      router.push("/tools")
      return
    }
    router.push(`/tools/${toolId}`)
  }

  const currentTool = selectedTool ? getToolById(selectedTool) : null

  return (
    <SidebarProvider>
      <ToolsSidebar
        selectedTool={selectedTool}
        onToolSelect={handleToolSelect}
      />

      <SidebarInset className="bg-background min-h-screen">
        <header className="border-border bg-background/90 sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground -ml-1 size-8" />
            <Separator
              orientation="vertical"
              className="data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList className="flex items-center gap-1.5 text-sm">
                <BreadcrumbItem>
                  {currentTool ? (
                    <BreadcrumbLink asChild>
                      <Link
                        href="/tools"
                        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors duration-150"
                      >
                        <LayoutGrid className="size-3.5 stroke-[1.5]" />
                        <span>Workbench</span>
                      </Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="text-foreground flex items-center gap-1.5 font-medium">
                      <LayoutGrid className="text-subtle-foreground size-3.5 stroke-[1.5]" />
                      <span>Workbench</span>
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>

                {currentTool && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="text-foreground flex items-center gap-2 font-medium">
                        <ToolIcon
                          toolId={currentTool.id}
                          category={currentTool.category}
                          className="text-brand size-4"
                        />
                        <span className="truncate">{currentTool.title}</span>
                        {!isToolCompleted(currentTool) && (
                          <span className="text-subtle-foreground border-border rounded-[5px] border px-1.5 py-0.5 font-mono text-[11px] font-normal">
                            Planned
                          </span>
                        )}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="border-border bg-card text-muted-foreground hover:text-foreground hidden h-8 items-center gap-2 rounded-[8px] border px-2.5 text-xs transition-colors duration-150 sm:inline-flex"
              aria-label="Open quick jump"
            >
              <Search className="size-3.5 stroke-[1.5]" />
              <span>Jump</span>
              <Kbd>⌘K</Kbd>
            </button>
            <ThemeSwitcher />
          </div>
        </header>

        <div className="flex flex-1 flex-col">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

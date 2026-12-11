"use client"

import * as React from "react"
import { Search } from "@/components/icons"

import { cn } from "@/lib/utils"

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  className?: string
  children?: React.ReactNode
}

export function EmptyState({
  icon,
  title,
  description,
  className,
  children,
}: EmptyStateProps) {
  const renderedIcon =
    typeof icon === "string" || icon === undefined ? (
      <Search className="text-subtle-foreground size-4 stroke-[1.5]" />
    ) : (
      icon
    )

  return (
    <div
      className={cn(
        "flex h-full min-h-[120px] items-center justify-center px-4 text-center",
        className
      )}
    >
      <div className="space-y-2">
        <div className="border-border bg-secondary mx-auto flex size-9 items-center justify-center rounded-[8px] border">
          {renderedIcon}
        </div>
        <div className="text-muted-foreground text-sm font-medium">{title}</div>
        {description && (
          <div className="text-subtle-foreground text-xs">{description}</div>
        )}
        {children}
      </div>
    </div>
  )
}

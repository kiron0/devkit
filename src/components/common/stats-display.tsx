"use client"

import { cn } from "@/lib/utils"

interface StatItem {
  label: string
  value: string | number
  variant?: "default" | "secondary" | "outline" | "destructive"
}

interface StatsDisplayProps {
  stats: StatItem[]
  className?: string
}

export function StatsDisplay({ stats, className }: StatsDisplayProps) {
  if (stats.length === 0) return null

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs tabular-nums",
        className
      )}
    >
      {stats.map((stat, index) => (
        <div key={index} className="flex items-center gap-1.5">
          <span
            className={cn(
              "font-medium",
              stat.variant === "destructive"
                ? "text-destructive"
                : "text-foreground"
            )}
          >
            {stat.value}
          </span>
          <span className="text-subtle-foreground">{stat.label}</span>
        </div>
      ))}
    </div>
  )
}

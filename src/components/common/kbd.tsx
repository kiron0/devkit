import * as React from "react"

import { cn } from "@/lib/utils"

interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
}

export function Kbd({ children, className, ...props }: KbdProps) {
  return (
    <kbd
      className={cn(
        "border-border bg-secondary text-muted-foreground inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border px-1.5 font-mono text-[0.6875rem] leading-none font-normal tabular-nums select-none",
        className
      )}
      {...props}
    >
      {children}
    </kbd>
  )
}

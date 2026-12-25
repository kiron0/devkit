"use client"

import { cn } from "@/lib/utils"
import { useScrolled } from "@/hooks/use-scrolled"
import { Button } from "@/components/ui/button"
import { ArrowUp } from "@/components/icons"

export function ScrollToTop() {
  const isVisible = useScrolled(() => window.innerHeight * 0.75)

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Scroll to top"
      title="Scroll to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0 })}
      className={cn(
        "bg-card text-muted-foreground fixed right-5 bottom-5 z-40 size-11 rounded-full shadow-sm transition-[opacity,translate,color,background-color] duration-200 sm:right-7 sm:bottom-7",
        isVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      )}
    >
      <ArrowUp className="size-4" />
    </Button>
  )
}

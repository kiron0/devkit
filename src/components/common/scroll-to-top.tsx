"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ArrowUp } from "@/components/icons"

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true })
  return () => window.removeEventListener("scroll", callback)
}

function getScrollSnapshot() {
  return window.scrollY > 300
}

function getServerScrollSnapshot() {
  return false
}

export function ScrollToTop() {
  const isVisible = React.useSyncExternalStore(
    subscribeScroll,
    getScrollSnapshot,
    getServerScrollSnapshot
  )

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      title="Scroll to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      onClick={handleScrollToTop}
      className={cn(
        "border-border/80 bg-card/85 text-muted-foreground hover:border-foreground/20 hover:bg-accent hover:text-foreground fixed right-5 bottom-5 z-40 grid size-10 cursor-pointer place-items-center rounded-xl border shadow-sm backdrop-blur-md transition-[opacity,transform,color,background-color,border-color] duration-200 active:scale-95 sm:right-7 sm:bottom-7",
        isVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      )}
    >
      <ArrowUp className="size-4" />
    </button>
  )
}

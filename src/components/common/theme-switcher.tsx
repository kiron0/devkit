"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { flushSync } from "react-dom"

import { useClientValue } from "@/hooks/use-client-value"
import { Button } from "@/components/ui/button"
import { Moon, Sun } from "@/components/icons"

function revealFrom(button: HTMLElement, change: () => void) {
  const root = document.documentElement
  if (root.classList.contains("theme-switching")) return
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (!document.startViewTransition || still) {
    change()
    return
  }

  const { left, top, width, height } = button.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )
  root.style.setProperty("--theme-origin", `${x}px ${y}px`)
  root.style.setProperty("--theme-radius", `${Math.ceil(radius)}px`)
  root.classList.add("theme-switching")
  document
    .startViewTransition(() => flushSync(change))
    .finished.finally(() => {
      root.classList.remove("theme-switching")
      root.style.removeProperty("--theme-origin")
      root.style.removeProperty("--theme-radius")
    })
}

export function ThemeSwitcher() {
  const { setTheme, resolvedTheme, systemTheme } = useTheme()
  const ready = useClientValue(() => true, false)
  const isDark = !ready || resolvedTheme !== "light"

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark"
    revealFrom(event.currentTarget, () => {
      document.documentElement.classList.toggle("dark", next === "dark")
      document.documentElement.classList.toggle("light", next === "light")
      setTheme(next === systemTheme ? "system" : next)
    })
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="text-muted-foreground hover:text-foreground size-8"
      onClick={toggle}
      aria-label={isDark ? "Use light theme" : "Use dark theme"}
      title={isDark ? "Use light theme" : "Use dark theme"}
    >
      {isDark ? (
        <Sun className="size-4 stroke-[1.5]" />
      ) : (
        <Moon className="size-4 stroke-[1.5]" />
      )}
    </Button>
  )
}

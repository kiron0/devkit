"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { Moon, Sun } from "@/components/icons"

const emptySubscribe = () => () => {}

export function ThemeSwitcher() {
  const { setTheme, resolvedTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const toggleTheme = React.useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }, [resolvedTheme, setTheme])

  return (
    <Button
      variant="ghost"
      size="icon"
      className="text-muted-foreground hover:text-foreground size-8"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
    >
      {mounted && resolvedTheme === "light" ? (
        <Moon className="size-4 stroke-[1.5]" />
      ) : (
        <Sun className="size-4 stroke-[1.5]" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

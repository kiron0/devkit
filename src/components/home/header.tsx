"use client"

import * as React from "react"
import { Route } from "next"
import Link from "next/link"
import { Config } from "@/config"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Kbd, Logo, ThemeSwitcher, useCommandMenu } from "@/components/common"
import { GitHub, Menu, Search } from "@/components/icons"

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true })
  return () => window.removeEventListener("scroll", callback)
}

function getScrollSnapshot() {
  return window.scrollY > 0
}

function getServerScrollSnapshot() {
  return false
}

export function Header() {
  const [isOpen, setIsOpen] = React.useState(false)
  const { setOpen: setCommandOpen } = useCommandMenu()
  const isScrolled = React.useSyncExternalStore(
    subscribeScroll,
    getScrollSnapshot,
    getServerScrollSnapshot
  )

  const scrollToSection = (id: string) => {
    setIsOpen(false)
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
    }, 80)
  }

  return (
    <header
      className={cn(
        "fixed top-0 z-50 w-full border-b transition-[background-color,border-color,backdrop-filter] duration-200",
        isScrolled
          ? "border-border bg-background/85 backdrop-blur-md"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo className="size-6" priority />
            <span className="text-foreground text-[16px] font-medium tracking-[-0.01em]">
              {Config.title}
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection("why-choose-us")}
              className="text-muted-foreground hover:text-foreground cursor-pointer text-sm transition-colors duration-150"
            >
              Why DevKit
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("featured-tools")}
              className="text-muted-foreground hover:text-foreground cursor-pointer text-sm transition-colors duration-150"
            >
              Featured
            </button>
            <Link
              href="/tools"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors duration-150"
            >
              All tools
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection("about")}
              className="text-muted-foreground hover:text-foreground cursor-pointer text-sm transition-colors duration-150"
            >
              About
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="border-border bg-card text-muted-foreground hover:text-foreground hidden h-8 cursor-pointer items-center gap-2 rounded-[8px] border px-2.5 text-xs transition-colors duration-150 sm:inline-flex"
            aria-label="Open quick jump"
          >
            <Search className="size-3.5 stroke-[1.5]" />
            <span>Search</span>
            <Kbd>⌘K</Kbd>
          </button>

          <ThemeSwitcher />

          <Link
            href={Config.social.github as Route}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "ghost",
              size: "icon",
              className:
                "text-muted-foreground hover:text-foreground hidden size-8 sm:inline-flex",
            })}
            aria-label="GitHub"
          >
            <GitHub className="size-4 stroke-[1.5]" />
          </Link>

          <Link
            href="/tools"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className: "hidden h-8 px-3.5 sm:inline-flex",
            })}
          >
            Open workbench
          </Link>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="size-8">
                <Menu className="size-4 stroke-[1.5]" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
              <SheetHeader className="border-border border-b px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-2.5 text-base font-medium">
                  <Logo className="size-5" />
                  <span>{Config.title}</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-4">
                <button
                  type="button"
                  onClick={() => scrollToSection("why-choose-us")}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-9 items-center rounded-[8px] px-3 text-left text-sm transition-colors duration-150"
                >
                  Why DevKit
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("featured-tools")}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-9 items-center rounded-[8px] px-3 text-left text-sm transition-colors duration-150"
                >
                  Featured
                </button>
                <Link
                  href="/tools"
                  onClick={() => setIsOpen(false)}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-9 items-center rounded-[8px] px-3 text-sm transition-colors duration-150"
                >
                  All tools
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection("about")}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-9 items-center rounded-[8px] px-3 text-left text-sm transition-colors duration-150"
                >
                  About
                </button>

                <div className="border-border mt-4 flex flex-col gap-2 border-t pt-4">
                  <Link
                    href="/tools"
                    onClick={() => setIsOpen(false)}
                    className={buttonVariants({
                      variant: "default",
                      className: "w-full justify-center",
                    })}
                  >
                    Open workbench
                  </Link>
                  <Link
                    href={Config.social.github as Route}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className={buttonVariants({
                      variant: "outline",
                      className: "w-full justify-center gap-2",
                    })}
                  >
                    <GitHub className="size-4 stroke-[1.5]" />
                    GitHub
                  </Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

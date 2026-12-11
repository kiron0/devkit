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
import {
  ChevronRight,
  GitHub,
  Info,
  Menu,
  Search,
  ShieldCheck,
  Wrench,
  Zap,
} from "@/components/icons"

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

  const handleBrandClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    setIsOpen(false)
    if (window.location.pathname === "/") {
      event.preventDefault()
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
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
          <Link
            href="/"
            onClick={handleBrandClick}
            className="flex items-center gap-2.5"
          >
            <Logo className="size-6" priority />
            <span className="text-foreground text-[16px] font-medium tracking-[-0.01em]">
              {Config.title}
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            <button
              type="button"
              onClick={() => scrollToSection("why-choose-us")}
              className="text-muted-foreground hover:text-foreground cursor-pointer text-sm whitespace-nowrap transition-colors duration-150"
            >
              Why DevKit
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("featured-tools")}
              className="text-muted-foreground hover:text-foreground cursor-pointer text-sm whitespace-nowrap transition-colors duration-150"
            >
              Featured
            </button>
            <Link
              href="/tools"
              className="text-muted-foreground hover:text-foreground text-sm whitespace-nowrap transition-colors duration-150"
            >
              All tools
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection("about")}
              className="text-muted-foreground hover:text-foreground cursor-pointer text-sm whitespace-nowrap transition-colors duration-150"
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
            <SheetTrigger asChild className="lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground size-8 rounded-lg"
              >
                <Menu className="size-4.5" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 gap-0 p-0 sm:max-w-xs">
              <SheetHeader className="border-border border-b px-5 py-4 text-left">
                <SheetTitle className="text-base font-medium">
                  <Link
                    href="/"
                    onClick={handleBrandClick}
                    className="inline-flex items-center gap-2.5"
                  >
                    <Logo className="size-5" />
                    <span>{Config.title}</span>
                  </Link>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false)
                      setCommandOpen(true)
                    }}
                    className="border-border bg-card/80 text-muted-foreground hover:bg-accent/60 hover:text-foreground flex h-10 w-full cursor-pointer items-center justify-between rounded-[10px] border px-3 text-sm transition-colors duration-150"
                  >
                    <span className="flex items-center gap-2.5">
                      <Search className="size-4" />
                      <span>Search tools</span>
                    </span>
                    <Kbd>⌘K</Kbd>
                  </button>

                  <nav className="border-border/70 bg-card/50 divide-border/60 flex flex-col divide-y overflow-hidden rounded-[12px] border">
                    <button
                      type="button"
                      onClick={() => scrollToSection("why-choose-us")}
                      className="text-foreground hover:bg-accent/60 flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 active:scale-[0.99]"
                    >
                      <span className="bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-[8px]">
                        <ShieldCheck className="size-4" />
                      </span>
                      <span className="flex-1">Why DevKit</span>
                      <ChevronRight className="text-muted-foreground/70 size-4 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection("featured-tools")}
                      className="text-foreground hover:bg-accent/60 flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 active:scale-[0.99]"
                    >
                      <span className="bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-[8px]">
                        <Zap className="size-4" />
                      </span>
                      <span className="flex-1">Featured</span>
                      <ChevronRight className="text-muted-foreground/70 size-4 shrink-0" />
                    </button>
                    <Link
                      href="/tools"
                      onClick={() => setIsOpen(false)}
                      className="text-foreground hover:bg-accent/60 flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 active:scale-[0.99]"
                    >
                      <span className="bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-[8px]">
                        <Wrench className="size-4" />
                      </span>
                      <span className="flex-1">All tools</span>
                      <ChevronRight className="text-muted-foreground/70 size-4 shrink-0" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => scrollToSection("about")}
                      className="text-foreground hover:bg-accent/60 flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 active:scale-[0.99]"
                    >
                      <span className="bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-[8px]">
                        <Info className="size-4" />
                      </span>
                      <span className="flex-1">About</span>
                      <ChevronRight className="text-muted-foreground/70 size-4 shrink-0" />
                    </button>
                  </nav>
                </div>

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
                    <GitHub className="size-4" />
                    GitHub
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

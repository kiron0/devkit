"use client"

import { Route } from "next"
import Link from "next/link"
import { Config } from "@/config"

import { cn } from "@/lib/utils"
import { useScrolled } from "@/hooks/use-scrolled"
import { Button, buttonVariants } from "@/components/ui/button"
import { Kbd, Logo, ThemeSwitcher, useCommandMenu } from "@/components/common"
import { ExternalLink } from "@/components/common/external-link"
import { GitHub, Search } from "@/components/icons"

import { MobileMenu, type NavItem } from "./mobile-menu"

const NAV: NavItem[] = [
  { href: "/#why-choose-us", label: "Why DevKit" },
  { href: "/#featured-tools", label: "Featured" },
  { href: "/tools", label: "All tools" },
  { href: "/#about", label: "About" },
]

export function Header() {
  const { setOpen: setCommandOpen } = useCommandMenu()
  const scrolled = useScrolled(() => 8)

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-200",
        scrolled
          ? "border-border bg-background/97 backdrop-blur-md"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="max-w-page mx-auto flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="focus-visible:ring-ring/50 flex min-h-11 items-center gap-2.5 rounded-[8px] outline-none focus-visible:ring-[3px]"
          >
            <Logo className="size-6" priority />
            <span className="text-foreground text-[1rem] font-medium tracking-[-0.01em]">
              {Config.title}
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href as Route}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 rounded-[4px] text-sm whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-[3px]"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCommandOpen(true)}
            className="text-muted-foreground hover:text-foreground hidden px-2.5 text-xs sm:inline-flex"
            aria-label="Search tools"
          >
            <Search className="size-3.5 stroke-[1.5]" />
            <span>Search</span>
            <Kbd>⌘K</Kbd>
          </Button>
          <ThemeSwitcher />
          <ExternalLink
            href={Config.social.github}
            className={buttonVariants({
              variant: "ghost",
              size: "icon",
              className:
                "text-muted-foreground hover:text-foreground hidden size-8 sm:inline-flex",
            })}
            aria-label="DevKit on GitHub"
          >
            <GitHub className="size-4 stroke-[1.5]" />
          </ExternalLink>
          <Link
            href="/tools"
            className={buttonVariants({
              size: "sm",
              className: "hidden px-3.5 sm:inline-flex",
            })}
          >
            Open workbench
          </Link>
          <MobileMenu items={NAV} scrolled={scrolled} />
        </div>
      </div>
    </header>
  )
}

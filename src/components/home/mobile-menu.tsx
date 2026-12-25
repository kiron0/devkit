"use client"

import { useEffect, useEffectEvent, useId, useRef, useState } from "react"
import { Route } from "next"
import Link from "next/link"
import { Config } from "@/config"

import { Button, buttonVariants } from "@/components/ui/button"
import { Kbd, useCommandMenu } from "@/components/common"
import { ExternalLink } from "@/components/common/external-link"
import { GitHub, Menu, Search, X } from "@/components/icons"

export interface NavItem {
  href: string
  label: string
}

const DESKTOP = "(min-width: 64rem)"

export function MobileMenu({
  items,
  scrolled,
}: {
  items: NavItem[]
  scrolled: boolean
}) {
  const [open, setOpen] = useState(false)
  const { setOpen: setCommandOpen } = useCommandMenu()
  const toggle = useRef<HTMLButtonElement>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const id = useId()

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape") return
    setOpen(false)
    toggle.current?.focus()
  })

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const scrollbar = window.innerWidth - root.clientWidth
    root.style.overflow = "hidden"
    root.style.paddingRight = `${scrollbar}px`
    const listen = (event: KeyboardEvent) => onKeyDown(event)
    const close = () => setOpen(false)
    const desktop = window.matchMedia(DESKTOP)
    window.addEventListener("keydown", listen)
    desktop.addEventListener("change", close)
    return () => {
      root.style.removeProperty("overflow")
      root.style.removeProperty("padding-right")
      window.removeEventListener("keydown", listen)
      desktop.removeEventListener("change", close)
    }
  }, [open])

  return (
    <div
      ref={wrapper}
      className="lg:hidden"
      onBlur={(event) => {
        const next = event.relatedTarget
        if (next && !wrapper.current?.contains(next)) setOpen(false)
      }}
    >
      <Button
        ref={toggle}
        type="button"
        variant="ghost"
        size="icon"
        className="text-muted-foreground hover:text-foreground size-11"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </Button>
      <div
        id={id}
        inert={!open}
        data-open={open}
        data-scrolled={scrolled}
        className="mobile-menu"
      >
        <div className="max-w-page mx-auto px-6 pt-2 pb-6">
          <Button
            type="button"
            variant="outline"
            className="text-muted-foreground h-11 w-full justify-between px-3"
            onClick={() => {
              setOpen(false)
              setCommandOpen(true)
            }}
          >
            <span className="flex items-center gap-2.5">
              <Search />
              Search tools
            </span>
            <Kbd>⌘K</Kbd>
          </Button>
          <nav aria-label="Mobile" className="divide-border mt-3 divide-y">
            {items.map(({ href, label }) => (
              <Link
                key={href}
                href={href as Route}
                onClick={() => setOpen(false)}
                className="text-foreground focus-visible:ring-ring/50 flex min-h-12 items-center rounded-[6px] text-base font-medium outline-none focus-visible:ring-[3px]"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <ExternalLink
              href={Config.social.github}
              onClick={() => setOpen(false)}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              <GitHub />
              GitHub
            </ExternalLink>
            <Link
              href="/tools"
              onClick={() => setOpen(false)}
              className={buttonVariants({ size: "lg" })}
            >
              Open workbench
            </Link>
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        data-open={open}
        onClick={() => setOpen(false)}
        className="mobile-menu-backdrop"
      />
    </div>
  )
}

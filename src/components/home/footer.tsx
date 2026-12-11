"use client"

import { Route } from "next"
import Link from "next/link"
import { Config } from "@/config"

import { Logo } from "@/components/common"
import { ArrowUp, GitHub } from "@/components/icons"

export function Footer() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <footer className="border-border bg-background border-t py-12">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2">
            <Link
              href="/"
              onClick={(event) => {
                if (window.location.pathname === "/") {
                  event.preventDefault()
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }
              }}
              className="inline-flex items-center gap-2.5"
            >
              <Logo className="size-6" />
              <span className="text-foreground text-[15px] font-medium">
                {Config.title}
              </span>
            </Link>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              {Config.shortDescription}
            </p>
            <p className="text-subtle-foreground text-xs">
              Built by{" "}
              <Link
                href={Config.author.url as Route}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors duration-150"
              >
                {Config.author.name}
              </Link>
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-foreground text-xs font-medium">Navigation</h3>
            <div className="flex flex-col gap-2 text-sm">
              <button
                type="button"
                onClick={() => scrollTo("why-choose-us")}
                className="text-muted-foreground hover:text-foreground w-fit cursor-pointer text-left transition-colors duration-150"
              >
                Why DevKit
              </button>
              <button
                type="button"
                onClick={() => scrollTo("featured-tools")}
                className="text-muted-foreground hover:text-foreground w-fit cursor-pointer text-left transition-colors duration-150"
              >
                Featured tools
              </button>
              <button
                type="button"
                onClick={() => scrollTo("demo")}
                className="text-muted-foreground hover:text-foreground w-fit cursor-pointer text-left transition-colors duration-150"
              >
                Regex demo
              </button>
              <Link
                href="/tools"
                className="text-muted-foreground hover:text-foreground w-fit transition-colors duration-150"
              >
                All tools
              </Link>
              <button
                type="button"
                onClick={() => scrollTo("about")}
                className="text-muted-foreground hover:text-foreground w-fit cursor-pointer text-left transition-colors duration-150"
              >
                About
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-foreground text-xs font-medium">Source</h3>
            <div>
              <Link
                href={Config.social.github as Route}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm transition-colors duration-150"
              >
                <GitHub className="size-4 stroke-[1.5]" />
                <span>GitHub</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="border-border mt-10 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center">
          <p className="text-subtle-foreground font-mono text-xs tabular-nums">
            © {new Date().getFullYear()} {Config.title} · MIT License
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs transition-colors duration-150"
          >
            <ArrowUp className="size-3.5 stroke-[1.5]" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  )
}

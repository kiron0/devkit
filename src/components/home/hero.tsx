import * as React from "react"
import { Route } from "next"
import Link from "next/link"
import { getToolStats } from "@/utils"

import { buttonVariants } from "@/components/ui/button"
import { ArrowRight } from "@/components/icons"

import { HeroWorkbenchPreview } from "./hero-workbench-preview"
import { QuickJump } from "./quick-jump"

const order = (value: number) =>
  ({ "--reveal-order": value }) as React.CSSProperties

export function Hero() {
  const stats = getToolStats()

  return (
    <section className="relative flex flex-col justify-between overflow-hidden pt-16 lg:min-h-[min(100svh,56rem)]">
      <div className="max-w-page relative mx-auto w-full flex-1 px-6 pt-12 pb-10 sm:pt-16 md:pt-20 md:pb-12">
        <svg
          aria-hidden="true"
          viewBox="0 0 480 400"
          className="pointer-events-none absolute top-60 left-[80%] hidden w-[44%] -translate-1/2 mask-radial-[50%_50%] mask-radial-from-60% mask-radial-to-100% lg:block"
        >
          <defs>
            <pattern
              id="hero-grid"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="5" cy="5" r="1.4" className="fill-foreground/15" />
            </pattern>
            <pattern
              id="hero-prompt"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="5" cy="5" r="2.8" className="fill-brand" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)" />
          <path
            d="M155 125 225 195 155 265 M245 265H335"
            fill="none"
            stroke="url(#hero-prompt)"
            strokeWidth="34"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="max-w-2xl">
          <h1
            data-reveal-load
            className="text-foreground text-[2.375rem] leading-[1.04] font-medium tracking-[-0.03em] sm:text-[3.375rem] lg:text-[4rem]"
          >
            Developer tools that run in your browser
          </h1>

          <p
            data-reveal-load
            style={order(1)}
            className="text-muted-foreground mt-5 max-w-[34rem] text-[1.0625rem] leading-[1.5] sm:text-[1.1875rem]"
          >
            Format JSON, test a regex, convert and shrink photos, merge PDFs and
            use {stats.readyTools - 4} more tools. No account needed.
          </p>

          <div
            data-reveal-load
            style={order(2)}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link href="/tools" className={buttonVariants({ size: "lg" })}>
              Open workbench
              <ArrowRight className="size-4 stroke-[1.5]" />
            </Link>
            <Link
              href={"/#demo" as Route}
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              Try the regex demo
            </Link>
          </div>

          <div
            data-reveal-load
            style={order(3)}
            className="text-subtle-foreground mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs tabular-nums"
          >
            <span>
              <span className="text-brand font-medium">{stats.readyTools}</span>{" "}
              tools
            </span>
            <span>Your files stay on your device</span>
            <QuickJump />
          </div>
        </div>
      </div>

      <div
        data-reveal-load
        style={order(4)}
        className="max-w-page mx-auto w-full px-6"
      >
        <HeroWorkbenchPreview />
      </div>
    </section>
  )
}

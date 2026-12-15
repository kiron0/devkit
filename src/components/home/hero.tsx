"use client"

import Image from "next/image"
import Link from "next/link"
import { getToolStats } from "@/utils"

import { buttonVariants } from "@/components/ui/button"
import { Kbd, useCommandMenu } from "@/components/common"
import { ArrowRight } from "@/components/icons"

import { HeroWorkbenchPreview } from "./hero-workbench-preview"

export function Hero() {
  const { setOpen: setCommandOpen } = useCommandMenu()
  const stats = getToolStats()

  return (
    <section className="relative flex flex-col justify-between overflow-hidden pt-16 lg:min-h-[100svh]">
      <div
        className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden bg-[#141415] dark:block"
        aria-hidden="true"
      >
        <Image
          src="/hero-bench.webp"
          alt=""
          fill
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-right opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141415] via-[#141415]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141415] via-[#141415]/30 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-[1200px] flex-1 px-6 pt-12 pb-10 sm:pt-16 md:pt-20 md:pb-12">
        <svg
          aria-hidden="true"
          viewBox="0 0 480 400"
          className="pointer-events-none absolute top-60 left-[80%] hidden w-[44%] -translate-1/2 mask-radial-[50%_50%] mask-radial-from-60% mask-radial-to-100% lg:block dark:hidden"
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

        <div className="animate-unslop-enter max-w-2xl">
          <h1 className="text-foreground text-[38px] leading-[1.04] font-medium tracking-[-0.03em] sm:text-[54px] lg:text-[64px]">
            Developer utilities that run in your browser
          </h1>

          <p className="text-muted-foreground mt-5 max-w-[34rem] text-[17px] leading-[1.5] sm:text-[19px]">
            Regex testing, JSON formatting, JWT inspection, CSS generators, and{" "}
            {stats.readyTools - 4} more tools with zero server round-trips and
            no account required
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/tools"
              className={buttonVariants({
                variant: "default",
                size: "lg",
              })}
            >
              Open workbench
              <ArrowRight className="size-4 stroke-[1.5]" />
            </Link>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("demo")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className={buttonVariants({
                variant: "secondary",
                size: "lg",
              })}
            >
              Try regex demo
            </button>
          </div>

          <div className="text-subtle-foreground mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs tabular-nums">
            <span>
              <span className="text-brand font-medium">{stats.readyTools}</span>{" "}
              ready tools
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>100% client-side</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>0 ms server latency</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hover:text-foreground inline-flex cursor-pointer items-center gap-1.5 transition-colors duration-150"
            >
              <Kbd>⌘K</Kbd>
              <span>quick jump</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1200px] px-6">
        <HeroWorkbenchPreview />
      </div>
    </section>
  )
}

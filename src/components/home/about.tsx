import { Route } from "next"
import Link from "next/link"
import { Config } from "@/config"

import { ArrowUpRight, Code2, Cpu, ShieldCheck } from "@/components/icons"

const PRINCIPLES = [
  {
    icon: Cpu,
    title: "Zero server round-trips",
    description:
      "Parsing, formatting, and validation run directly in memory using Web APIs and dedicated workers",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    description:
      "JWT tokens, JSON payloads, and code snippets never leave your browser tab",
  },
  {
    icon: Code2,
    title: "Open source & inspectable",
    description:
      "Every utility lives in a readable TypeScript codebase you can inspect, fork, or self-host",
  },
]

export function About() {
  return (
    <section id="about" className="border-border border-t py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-foreground text-[28px] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[36px]">
              Local-first by architecture
            </h2>
            <p className="text-muted-foreground mt-3 text-base leading-relaxed">
              DevKit replaces ad-heavy single-purpose converter sites with one
              consistent, keyboard-navigable workbench
            </p>
            <div className="mt-6">
              <Link
                href={Config.social.github as Route}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 font-mono text-xs transition-colors duration-150"
              >
                <span>Inspect source on GitHub</span>
                <ArrowUpRight className="size-3.5 stroke-[1.5]" />
              </Link>
            </div>
          </div>

          <div className="border-border bg-card divide-y overflow-hidden rounded-[12px] border lg:col-span-7">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-start gap-4 p-6">
                  <div className="border-border bg-secondary/70 flex size-9 shrink-0 items-center justify-center rounded-[8px] border">
                    <Icon
                      className="text-subtle-foreground size-4 stroke-[1.5]"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="text-foreground text-[15px] font-medium">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

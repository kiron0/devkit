import { Config } from "@/config"

import { ExternalLink } from "@/components/common/external-link"
import { ArrowUpRight, Code2, Cpu, ShieldCheck } from "@/components/icons"

const PRINCIPLES = [
  {
    icon: Cpu,
    title: "Works on your device",
    description:
      "Tools read and change your files in the browser. Only the Meta Tag Checker asks the DevKit server, to load the page you enter",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    description:
      "Photos, PDFs, tokens and code you add to a tool are not uploaded",
  },
  {
    icon: Code2,
    title: "Open source",
    description: "Read the TypeScript code, change it, or run your own copy",
  },
]

export function About() {
  return (
    <section id="about" className="border-border border-t py-20 sm:py-28">
      <div className="max-w-page mx-auto px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-5">
            <h2 className="text-foreground text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[2.25rem]">
              Your work stays with you
            </h2>
            <p className="text-muted-foreground mt-3 text-base leading-relaxed">
              One place for the converters, checkers and editors you would
              otherwise search for one by one
            </p>
            <div className="mt-6">
              <ExternalLink
                href={Config.social.github}
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 font-mono text-xs transition-colors duration-150"
              >
                <span>Read the source on GitHub</span>
                <ArrowUpRight className="size-3.5 stroke-[1.5]" />
              </ExternalLink>
            </div>
          </div>

          <div
            data-reveal
            className="border-border bg-card divide-y overflow-hidden rounded-[12px] border lg:col-span-7"
          >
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
                    <h3 className="text-foreground text-[0.9375rem] font-medium">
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

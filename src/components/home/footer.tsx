import { Route } from "next"
import Link from "next/link"
import { Config } from "@/config"

import { Logo } from "@/components/common"
import { ExternalLink } from "@/components/common/external-link"
import { ArrowUp, GitHub } from "@/components/icons"

export function Footer() {
  return (
    <footer className="border-border bg-background border-t py-12">
      <div className="max-w-page mx-auto px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Logo className="size-6" />
              <span className="text-foreground text-[0.9375rem] font-medium">
                {Config.title}
              </span>
            </Link>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              {Config.shortDescription}
            </p>
            <p className="text-subtle-foreground text-xs">
              Built by{" "}
              <ExternalLink
                href={Config.author.url}
                className="text-muted-foreground hover:text-foreground transition-colors duration-150"
              >
                {Config.author.name}
              </ExternalLink>
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-foreground text-xs font-medium">Navigation</h3>
            <div className="flex flex-col gap-2 text-sm">
              <Link
                href={"/#why-choose-us" as Route}
                className="text-muted-foreground hover:text-foreground w-fit transition-colors duration-150 pointer-coarse:py-2.5"
              >
                Why DevKit
              </Link>
              <Link
                href={"/#featured-tools" as Route}
                className="text-muted-foreground hover:text-foreground w-fit transition-colors duration-150 pointer-coarse:py-2.5"
              >
                Featured tools
              </Link>
              <Link
                href={"/#demo" as Route}
                className="text-muted-foreground hover:text-foreground w-fit transition-colors duration-150 pointer-coarse:py-2.5"
              >
                Regex demo
              </Link>
              <Link
                href="/tools"
                className="text-muted-foreground hover:text-foreground w-fit transition-colors duration-150"
              >
                All tools
              </Link>
              <Link
                href={"/#about" as Route}
                className="text-muted-foreground hover:text-foreground w-fit transition-colors duration-150 pointer-coarse:py-2.5"
              >
                About
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-foreground text-xs font-medium">Source</h3>
            <div>
              <ExternalLink
                href={Config.social.github}
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm transition-colors duration-150"
              >
                <GitHub className="size-4 stroke-[1.5]" />
                <span>GitHub</span>
              </ExternalLink>
            </div>
          </div>
        </div>

        <div className="border-border mt-10 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center">
          <p className="text-subtle-foreground font-mono text-xs tabular-nums">
            © {new Date().getFullYear()} {Config.title} · MIT License
          </p>

          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex min-h-6 items-center gap-1.5 font-mono text-xs transition-colors duration-150"
          >
            <ArrowUp className="size-3.5 stroke-[1.5]" />
            <span>Back to top</span>
          </Link>
        </div>
      </div>
    </footer>
  )
}

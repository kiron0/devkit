import { Config } from "@/config"

import { Keyboard, Share2, ShieldCheck, Wrench } from "@/components/icons"

const FEATURE_ICONS: Record<string, typeof Wrench> = {
  wrench: Wrench,
  shield: ShieldCheck,
  keyboard: Keyboard,
  share: Share2,
}

export function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      className="border-border border-t py-20 sm:py-28"
    >
      <div className="max-w-page mx-auto px-6">
        <div data-reveal className="max-w-xl">
          <h2 className="text-foreground text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[2.25rem]">
            Built for everyday engineering work
          </h2>
          <p className="text-muted-foreground mt-3 text-base leading-relaxed">
            One workbench for the small jobs, without ads or sign-in
          </p>
        </div>

        <div
          data-reveal
          className="border-border bg-card mt-12 grid grid-cols-1 divide-y overflow-hidden rounded-[12px] border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
        >
          {Config.features.map((feature, index) => {
            const Icon = FEATURE_ICONS[feature.icon] ?? Wrench
            return (
              <div key={feature.title} className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-subtle-foreground font-mono text-xs tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    className="text-subtle-foreground size-4 stroke-[1.5]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-foreground mt-5 text-[0.9375rem] font-medium">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

import { RegexTesterCompact } from "@/components/tools/regex-tester/regex-tester-compact"

export function Demo() {
  return (
    <section id="demo" className="border-border border-t py-20 sm:py-28">
      <div className="max-w-page mx-auto px-6">
        <div data-reveal className="mb-12 max-w-xl">
          <h2 className="text-foreground text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[2.25rem]">
            Try the regex tester
          </h2>
          <p className="text-muted-foreground mt-3 text-base leading-relaxed">
            Type a pattern and see the matches light up as you go
          </p>
        </div>

        <div data-reveal>
          <RegexTesterCompact />
        </div>
      </div>
    </section>
  )
}

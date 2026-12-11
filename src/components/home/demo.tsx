import { RegexTesterCompact } from "@/components/tools/regex-tester/regex-tester-compact"

export function Demo() {
  return (
    <section id="demo" className="border-border border-t py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-12 max-w-xl">
          <h2 className="text-foreground text-[28px] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[36px]">
            Try the regex tester
          </h2>
          <p className="text-muted-foreground mt-3 text-base leading-relaxed">
            Test regular expressions with live match highlighting and timing
            right here
          </p>
        </div>

        <RegexTesterCompact />
      </div>
    </section>
  )
}

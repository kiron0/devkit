import { cn } from "@/lib/utils"

interface Feature {
  icon?: string
  title: string
  description: string
}

interface FeatureGridProps {
  features: Feature[]
  className?: string
}

export function FeatureGrid({ features, className = "" }: FeatureGridProps) {
  return (
    <div
      data-reveal
      className={cn("border-border mt-12 border-t pt-8", className)}
    >
      <h2 className="text-subtle-foreground mb-4 text-xs font-medium">
        Capabilities
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature, index) => (
          <div
            key={index}
            className="border-border bg-card rounded-[12px] border p-5"
          >
            <div className="text-subtle-foreground font-mono text-xs tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </div>
            <h3 className="text-foreground mt-3 text-sm font-medium">
              {feature.title}
            </h3>
            <p className="text-muted-foreground mt-1 text-[0.8125rem] leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

import { ReactNode } from "react"

interface ToolLayoutProps {
  title: string
  description: string
  children: ReactNode
}

export function ToolLayout({ title, description, children }: ToolLayoutProps) {
  return (
    <div className="mx-auto w-full max-w-[1440px] min-w-0">
      <div className="border-border border-b px-4 py-6 sm:px-6 md:px-8">
        <h1 className="text-foreground text-2xl leading-[1.15] font-medium tracking-[-0.02em] md:text-[28px]">
          {title}
        </h1>
        <p className="text-muted-foreground mt-1.5 max-w-2xl text-sm leading-relaxed">
          {description}
        </p>
      </div>
      <div className="min-w-0 px-4 py-6 sm:px-6 md:px-8">{children}</div>
    </div>
  )
}

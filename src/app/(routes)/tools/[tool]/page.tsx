import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Config } from "@/config"
import { TOOLS } from "@/utils"
import { renderDynamicTool } from "@/utils/tool-components"

interface ToolPageProps {
  params: Promise<{ tool: string }>
}

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ tool: tool.id }))
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { tool: toolId } = await params

  const tool = TOOLS.find((t) => t.id === toolId)

  if (!tool) return {}

  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: tool.path },
    openGraph: {
      type: "website",
      siteName: Config.title,
      title: tool.title,
      description: tool.description,
      url: tool.path,
      images: [Config.ogImage],
    },
  }
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { tool: toolId } = await params

  const tool = TOOLS.find((t) => t.id === toolId)
  const rendered = tool ? renderDynamicTool(tool.id) : null

  if (!tool || !rendered) {
    notFound()
  }

  return rendered
}

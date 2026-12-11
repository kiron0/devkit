import { notFound } from "next/navigation"
import { TOOLS } from "@/utils"
import { renderDynamicTool } from "@/utils/tool-components"

interface ToolPageProps {
  params: Promise<{ tool: string }>
}

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ tool: tool.id }))
}

export const generateMetadata = async ({ params }: ToolPageProps) => {
  const { tool: toolId } = await params

  const tool = TOOLS.find((t) => t.id === toolId)

  return {
    title: tool?.title,
    description: tool?.description,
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

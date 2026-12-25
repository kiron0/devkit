import type { MetadataRoute } from "next"
import { getReadyTools } from "@/utils"
import { getBaseURL } from "@/utils/base-url"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = await getBaseURL()
  return [
    { url: baseUrl, priority: 1 },
    { url: `${baseUrl}/tools`, priority: 0.9 },
    ...getReadyTools().map((tool) => ({
      url: `${baseUrl}${tool.path}`,
      priority: tool.featured ? 0.8 : 0.6,
    })),
  ]
}

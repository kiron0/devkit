import {
  CATEGORY_ICON_MAP,
  TOOL_ICON_MAP,
  Wrench,
  type DevKitIcon,
} from "@/components/icons"

import { cn } from "@/lib/utils"

export function getToolCustomIcon(
  toolId?: string,
  category?: string
): DevKitIcon {
  if (toolId && TOOL_ICON_MAP[toolId]) {
    return TOOL_ICON_MAP[toolId]
  }
  if (category && CATEGORY_ICON_MAP[category]) {
    return CATEGORY_ICON_MAP[category]
  }
  return Wrench
}

export function getCategoryCustomIcon(category?: string): DevKitIcon {
  if (category && CATEGORY_ICON_MAP[category]) {
    return CATEGORY_ICON_MAP[category]
  }
  return Wrench
}

interface ToolIconProps {
  toolId?: string
  category?: string
  className?: string
}

export function ToolIcon({ toolId, category, className }: ToolIconProps) {
  const Icon = getToolCustomIcon(toolId, category)
  return (
    <Icon
      className={cn("size-4 shrink-0", className)}
      aria-hidden="true"
    />
  )
}

interface CategoryIconProps {
  category?: string
  className?: string
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const Icon = getCategoryCustomIcon(category)
  return (
    <Icon
      className={cn("size-4 shrink-0", className)}
      aria-hidden="true"
    />
  )
}

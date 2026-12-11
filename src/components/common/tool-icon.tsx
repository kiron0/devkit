import {
  AlignLeft,
  ArrowLeftRight,
  Binary,
  Braces,
  Calculator,
  CalendarClock,
  CaseSensitive,
  Clock,
  Code2,
  Copyright,
  Cpu,
  Database,
  Eye,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  GitBranch,
  Globe,
  Hash,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutGrid,
  Link2,
  Lock,
  type LucideIcon,
  MessageSquareCode,
  MonitorSmartphone,
  MousePointerClick,
  Palette,
  Play,
  QrCode,
  Radio,
  Regex,
  Scissors,
  Search,
  ShieldCheck,
  Tags,
  Terminal,
  Type,
  Video,
  Wrench,
} from "lucide-react"

import { cn } from "@/lib/utils"

const TOOL_ICON_MAP: Record<string, LucideIcon> = {
  "uuid-generator": Fingerprint,
  "regex-tester": Regex,
  "jwt-decoder": KeyRound,
  "hash-generator": Hash,
  "qr-generator": QrCode,
  "json-to-typescript": Braces,
  "cron-calculator": CalendarClock,
  "http-status-lookup": Globe,
  "git-command-generator": GitBranch,
  "responsive-testing": MonitorSmartphone,
  playground: Terminal,
  "meta-tag-generator": Tags,
  "copyright-code-generator": Copyright,
  "lorem-generator": AlignLeft,
  "text-utilities": CaseSensitive,
  "prompt-filler": MessageSquareCode,
  markdown: FileText,
  "morse-code-translator": Radio,
  "color-converter": Palette,
  "image-converter": ImageIcon,
  "image-background-remover": Scissors,
  "password-generator": Lock,
  "json-formatter": Braces,
  "code-beautifier": Code2,
  "sql-formatter": Database,
  "css-layout-generator": LayoutGrid,
  "css-animation-generator": Play,
  "css-box-shadow-generator": Layers,
  "css-cursor-viewer": MousePointerClick,
  "timestamp-converter": Clock,
  "csv-json-converter": FileSpreadsheet,
  "number-base-converter": Binary,
  base64: Lock,
  "url-encoder": Link2,
  "font-pair-previewer-design": Type,
  "seo-checker": Search,
  "html-pdf-converter": FileCode2,
  "screen-recorder": Video,
}

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  "Developer Tools": Terminal,
  "Text Tools": AlignLeft,
  "Color Tools": Palette,
  "Image Tools": ImageIcon,
  "Security Tools": ShieldCheck,
  "Code Formatters": Code2,
  "CSS Tools": LayoutGrid,
  "Input Validators": ShieldCheck,
  "Data Converters": ArrowLeftRight,
  "File Tools": FileCode2,
  "String Encoders": Binary,
  "SEO Tools": Search,
  "Design Tools": Layers,
  "Font Tools": Type,
  "Video Tools": Video,
  "UI Calculators": Calculator,
  "Code Optimizers": Code2,
  "Data Viewers": Eye,
  "Debug Tools": Wrench,
  "PDF Tools": FileText,
  "Productivity Tools": Clock,
  "AI Client-side Tools": Cpu,
  "Math Tools": Calculator,
}

export function getToolLucideIcon(toolId?: string, category?: string): LucideIcon {
  if (toolId && TOOL_ICON_MAP[toolId]) {
    return TOOL_ICON_MAP[toolId]
  }
  if (category && CATEGORY_ICON_MAP[category]) {
    return CATEGORY_ICON_MAP[category]
  }
  return Wrench
}

export function getCategoryLucideIcon(category?: string): LucideIcon {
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
  const Icon = getToolLucideIcon(toolId, category)
  return (
    <Icon
      className={cn("size-4 shrink-0 stroke-[1.5]", className)}
      aria-hidden="true"
    />
  )
}

interface CategoryIconProps {
  category?: string
  className?: string
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const Icon = getCategoryLucideIcon(category)
  return (
    <Icon
      className={cn("size-4 shrink-0 stroke-[1.5]", className)}
      aria-hidden="true"
    />
  )
}

"use client"

import { useRef, useState } from "react"

import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Copy, Search } from "@/components/icons"

interface CursorType {
  value: string
  label: string
  description: string
  category: string
}

const CSS_CURSORS: CursorType[] = [
  {
    value: "auto",
    label: "auto",
    description: "Default cursor",
    category: "Basic",
  },
  {
    value: "default",
    label: "default",
    description: "Default arrow cursor",
    category: "Basic",
  },
  {
    value: "pointer",
    label: "pointer",
    description: "Link-style hand pointer",
    category: "Basic",
  },
  {
    value: "wait",
    label: "wait",
    description: "Loading or wait state",
    category: "Basic",
  },
  {
    value: "text",
    label: "text",
    description: "I-beam for text selection",
    category: "Basic",
  },
  {
    value: "move",
    label: "move",
    description: "Move or drag action",
    category: "Basic",
  },
  {
    value: "help",
    label: "help",
    description: "Help cursor with question mark",
    category: "Basic",
  },
  {
    value: "crosshair",
    label: "crosshair",
    description: "Cross-shaped targeting",
    category: "Basic",
  },
  {
    value: "not-allowed",
    label: "not-allowed",
    description: "Action not allowed",
    category: "Basic",
  },
  {
    value: "none",
    label: "none",
    description: "No cursor displayed",
    category: "Basic",
  },

  {
    value: "grab",
    label: "grab",
    description: "Draggable item (open hand)",
    category: "Grab",
  },
  {
    value: "grabbing",
    label: "grabbing",
    description: "Item being dragged (closed hand)",
    category: "Grab",
  },

  {
    value: "zoom-in",
    label: "zoom-in",
    description: "Zoom into content",
    category: "Zoom",
  },
  {
    value: "zoom-out",
    label: "zoom-out",
    description: "Zoom out of content",
    category: "Zoom",
  },

  {
    value: "col-resize",
    label: "col-resize",
    description: "Resize column",
    category: "Resize",
  },
  {
    value: "row-resize",
    label: "row-resize",
    description: "Resize row",
    category: "Resize",
  },
  {
    value: "n-resize",
    label: "n-resize",
    description: "Resize north",
    category: "Resize",
  },
  {
    value: "e-resize",
    label: "e-resize",
    description: "Resize east",
    category: "Resize",
  },
  {
    value: "s-resize",
    label: "s-resize",
    description: "Resize south",
    category: "Resize",
  },
  {
    value: "w-resize",
    label: "w-resize",
    description: "Resize west",
    category: "Resize",
  },
  {
    value: "ne-resize",
    label: "ne-resize",
    description: "Resize northeast",
    category: "Resize",
  },
  {
    value: "nw-resize",
    label: "nw-resize",
    description: "Resize northwest",
    category: "Resize",
  },
  {
    value: "se-resize",
    label: "se-resize",
    description: "Resize southeast",
    category: "Resize",
  },
  {
    value: "sw-resize",
    label: "sw-resize",
    description: "Resize southwest",
    category: "Resize",
  },

  {
    value: "progress",
    label: "progress",
    description: "Progress indicator",
    category: "Other",
  },
  {
    value: "alias",
    label: "alias",
    description: "Create alias",
    category: "Other",
  },
  {
    value: "copy",
    label: "copy",
    description: "Copy action",
    category: "Other",
  },
  {
    value: "context-menu",
    label: "context-menu",
    description: "Context menu",
    category: "Other",
  },
  {
    value: "cell",
    label: "cell",
    description: "Table cell selection",
    category: "Other",
  },
  {
    value: "vertical-text",
    label: "vertical-text",
    description: "Vertical text selection",
    category: "Other",
  },
  {
    value: "no-drop",
    label: "no-drop",
    description: "No drop allowed",
    category: "Other",
  },
  {
    value: "all-scroll",
    label: "all-scroll",
    description: "Scroll in all directions",
    category: "Other",
  },
]

const CURSOR_CATEGORIES = [
  "All",
  ...new Set(CSS_CURSORS.map((cursor) => cursor.category)),
].sort()

export function CSSCursorViewer() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedCursor, setSelectedCursor] = useState("pointer")
  const previewRef = useRef<HTMLDivElement>(null)

  const filteredCursors = CSS_CURSORS.filter((cursor) => {
    const matchesSearch =
      cursor.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cursor.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory =
      selectedCategory === "All" || cursor.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const copyCursor = async (cursorValue: string) => {
    const cssCode = `cursor: ${cursorValue};`
    await navigator.clipboard.writeText(cssCode).then(() => {
      toast({
        title: "Copied",
        description: `Cursor CSS ${cursorValue} has been copied to clipboard`,
      })
    })
  }

  const copyAllCursors = async () => {
    const allCursors = CSS_CURSORS.map(
      (cursor) => `cursor: ${cursor.value};`
    ).join("\n")
    await navigator.clipboard.writeText(allCursors).then(() => {
      toast({
        title: "Copied",
        description: "All cursor styles have been copied to clipboard",
      })
    })
  }

  const selectCursor = (cursorValue: string) => {
    setSelectedCursor(cursorValue)
    previewRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }

  const features = [
    {
      title: "Live Preview",
      description:
        "See cursor styles in action with interactive previews for each cursor type.",
      icon: "tool",
    },
    {
      title: "One-Click Copy",
      description: "Copy CSS cursor properties instantly with a single click.",
      icon: "tool",
    },
    {
      title: "Search & Filter",
      description:
        "Find specific cursor types quickly with search and category filtering.",
      icon: "tool",
    },
    {
      title: "Developer Ready",
      description:
        "Perfect for web developers, UI designers, and students learning CSS.",
      icon: "tool",
    },
  ]

  return (
    <ToolLayout
      title="CSS Cursor Viewer"
      description="Explore all CSS cursor types with live previews and one-click copy functionality. Easily find and use cursor styles like grab, crosshair, zoom-in, and more."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Search & Filter Cursors</CardTitle>
            <CardDescription>
              Find the perfect cursor style for your project
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="search">Search Cursors</Label>
                <div className="relative">
                  <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
                  <Input
                    id="search"
                    placeholder="Search cursor types..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={selectedCategory}
                  onValueChange={(value) => setSelectedCategory(value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURSOR_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={copyAllCursors} variant="outline" size="sm">
                <Copy className="h-4 w-4" />
                Copy All Cursors
              </Button>
              <div className="text-muted-foreground flex items-center text-sm">
                {filteredCursors.length} cursor
                {filteredCursors.length !== 1 ? "s" : ""} found
              </div>
            </div>
          </CardContent>
        </Card>

        <Card ref={previewRef}>
          <CardHeader>
            <CardTitle>Live Preview</CardTitle>
            <CardDescription>
              Hover over the preview area to see the selected cursor in action
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Label>Selected Cursor:</Label>
                <code className="bg-muted rounded px-2 py-1 text-sm">
                  cursor: {selectedCursor};
                </code>
                <Button
                  onClick={() => copyCursor(selectedCursor)}
                  size="sm"
                  variant="outline"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
              </div>
              <div
                className="border-muted-foreground/25 text-muted-foreground hover:border-muted-foreground/50 flex h-32 w-full items-center justify-center rounded-lg border-2 border-dashed transition-colors"
                style={{ cursor: selectedCursor }}
              >
                <div className="text-center">
                  <div className="text-lg font-medium">Hover to Preview</div>
                  <div className="text-sm">cursor: {selectedCursor}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>CSS Cursor Styles</CardTitle>
            <CardDescription>
              Click on any cursor to preview it and copy the CSS code
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredCursors.map((cursor) => (
                <div
                  key={cursor.value}
                  className={`cursor-pointer rounded-[8px] border p-4 transition-colors duration-150 ${
                    selectedCursor === cursor.value
                      ? "border-brand bg-secondary/70"
                      : "border-border hover:border-foreground/25"
                  }`}
                  onClick={() => selectCursor(cursor.value)}
                  style={{ cursor: cursor.value }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <code className="bg-muted rounded px-2 py-1 font-mono text-sm">
                        {cursor.label}
                      </code>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation()
                          copyCursor(cursor.value)
                        }}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        aria-label={`Copy cursor: ${cursor.value}`}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="text-muted-foreground text-xs">
                      {cursor.description}
                    </div>
                    <div className="text-primary text-xs font-medium">
                      {cursor.category}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {filteredCursors.length === 0 && (
              <div className="text-muted-foreground py-8 text-center">
                No cursors found matching your search criteria.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage Examples</CardTitle>
            <CardDescription>
              Common use cases for different cursor types
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h4 className="font-medium">Interactive Elements</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: pointer;
                    </code>{" "}
                    - Buttons, links
                  </div>
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: text;
                    </code>{" "}
                    - Input fields, text areas
                  </div>
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: grab;
                    </code>{" "}
                    - Draggable elements
                  </div>
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: not-allowed;
                    </code>{" "}
                    - Disabled elements
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="font-medium">User Feedback</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: wait;
                    </code>{" "}
                    - Loading states
                  </div>
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: help;
                    </code>{" "}
                    - Help tooltips
                  </div>
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: crosshair;
                    </code>{" "}
                    - Selection tools
                  </div>
                  <div>
                    <code className="bg-muted rounded px-2 py-1">
                      cursor: zoom-in;
                    </code>{" "}
                    - Zoom controls
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <FeatureGrid features={features} />
    </ToolLayout>
  )
}

// Common patterns for tools to reduce duplication

export const COMMON_FEATURES = {
  REAL_TIME: {
    icon: "zap",
    title: "Real-time output",
    description: "Instant local updates as you edit",
  },
  FILE_SUPPORT: {
    icon: "folder",
    title: "File import & export",
    description: "Load files directly and save results",
  },
  COPY_READY: {
    icon: "copy",
    title: "One-click copy",
    description: "Copy clean output straight to your clipboard",
  },
  VALIDATION: {
    icon: "check",
    title: "Live validation",
    description: "Immediate syntax and input checks",
  },
  CUSTOMIZABLE: {
    icon: "sliders",
    title: "Configurable options",
    description: "Tune formatting and generator settings",
  },
  HISTORY: {
    icon: "history",
    title: "Session history",
    description: "Review recent runs without leaving the tab",
  },
  EXPORT: {
    icon: "download",
    title: "Multiple formats",
    description: "Download results in standard formats",
  },
  PRIVACY: {
    icon: "lock",
    title: "Local execution",
    description: "All processing happens in your browser",
  },
}

export const getCommonFeatures = (
  featureKeys: (keyof typeof COMMON_FEATURES)[]
): Array<{ icon: string; title: string; description: string }> => {
  return featureKeys.map((key) => COMMON_FEATURES[key])
}

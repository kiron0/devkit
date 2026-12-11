import * as React from "react"

// Treat tablet widths as mobile so the Sheet/drawer is used on tablets
const MOBILE_BREAKPOINT = 1440
const MEDIA_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(callback: () => void) {
  const mql = window.matchMedia(MEDIA_QUERY)
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

function getSnapshot() {
  return window.innerWidth < MOBILE_BREAKPOINT
}

function getServerSnapshot() {
  return false
}

export function useSidebarMobile() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

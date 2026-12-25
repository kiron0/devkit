"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

function dropHash() {
  if (!window.location.hash) return
  const { pathname, search } = window.location
  window.history.replaceState(window.history.state, "", pathname + search)
}

function goToSection(hash: string): boolean {
  const target = document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!target) return false
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1
  target.dataset.section = ""
  target.scrollIntoView()
  target.focus({ preventScroll: true })
  return true
}

function followSamePageLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (!(event.target instanceof Element)) return
  const link = event.target.closest<HTMLAnchorElement>("a[href]")
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return

  const url = new URL(link.href)
  const { origin, pathname, search } = window.location
  if (url.origin !== origin || url.pathname !== pathname) return
  if (!url.hash) {
    if (url.search !== search) return
    event.preventDefault()
    window.scrollTo({ top: 0 })
    return
  }
  if (goToSection(url.hash)) event.preventDefault()
}

function setUpReveal(): () => void {
  for (const list of document.querySelectorAll("[data-reveal='list']")) {
    Array.from(list.children).forEach((child, index) => {
      if (child instanceof HTMLElement) {
        child.style.setProperty("--reveal-order", String(Math.min(index, 5)))
      }
    })
  }
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (still || !("IntersectionObserver" in window)) return () => {}

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting && boundingClientRect.top >= 0) continue
        if (target instanceof HTMLElement) target.dataset.revealState = "shown"
        observer.unobserve(target)
      }
    },
    { rootMargin: "0px 0px -12% 0px" }
  )
  const targets = document.querySelectorAll<HTMLElement>("[data-reveal]")
  for (const target of targets) {
    if (target.dataset.revealState === "shown") continue
    if (target.getBoundingClientRect().top <= window.innerHeight) continue
    target.dataset.revealState = "waiting"
    observer.observe(target)
  }
  return () => {
    observer.disconnect()
    for (const target of targets) {
      if (target.dataset.revealState === "waiting") {
        delete target.dataset.revealState
      }
    }
  }
}

export function PageBehaviors() {
  const pathname = usePathname()

  useEffect(() => {
    window.addEventListener("click", followSamePageLink, true)
    window.addEventListener("hashchange", dropHash)
    return () => {
      window.removeEventListener("click", followSamePageLink, true)
      window.removeEventListener("hashchange", dropHash)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      const { hash } = window.location
      if (hash && goToSection(hash)) dropHash()
    })
    const stop = setUpReveal()
    return () => {
      clearTimeout(timer)
      stop()
    }
  }, [pathname])

  return null
}

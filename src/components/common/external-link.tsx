import * as React from "react"

export function ExternalLink({
  children,
  "aria-label": label,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  return (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label && `${label} (opens in a new tab)`}
    >
      {children}
      {!label && (
        <>
          {" "}
          <span className="sr-only">(opens in a new tab)</span>
        </>
      )}
    </a>
  )
}

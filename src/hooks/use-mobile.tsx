import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}

/**
 * A panel that starts open on desktop and closed on phones. Until the player
 * toggles it, `hideOnPhone` lets CSS decide, so nothing flashes open on load.
 */
export function useOpenOnDesktop() {
  const isMobile = useIsMobile()
  const [choice, setChoice] = React.useState<boolean | null>(null)
  return {
    open: choice ?? !isMobile,
    onOpenChange: setChoice,
    hideOnPhone: choice === null ? "max-md:hidden" : "",
  }
}

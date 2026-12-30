import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Scrolls to top on navigation, or to the element referenced by the URL hash. */
export function ScrollManager() {
  const location = useLocation()

  useEffect(() => {
    const { hash } = location
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return undefined
    }
    let attempts = 0
    let timer = 0
    const tryScroll = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
      attempts += 1
      if (attempts < 20) timer = window.setTimeout(tryScroll, 100)
    }
    tryScroll()
    return () => window.clearTimeout(timer)
  }, [location])

  return null
}

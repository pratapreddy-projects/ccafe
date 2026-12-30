import { useEffect } from 'react'
import { BRAND } from '@/constants/brand'

export const useDocumentTitle = (title?: string): void => {
  useEffect(() => {
    document.title = title ? `${title} · ${BRAND.fullName}` : `${BRAND.fullName} — ${BRAND.tagline}`
  }, [title])
}

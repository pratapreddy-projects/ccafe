const UNSPLASH_HOST = 'images.unsplash.com'

/** Builds an optimised Unsplash CDN URL for a photo id. */
export const unsplash = (photoId: string, width = 900, quality = 80): string =>
  `https://${UNSPLASH_HOST}/photo-${photoId}?auto=format&fit=crop&w=${width}&q=${quality}`

const withWidth = (src: string, width: number): string => {
  const url = new URL(src)
  url.searchParams.set('w', String(width))
  return url.toString()
}

/** Responsive srcset for CDN images that support width transforms. */
export const buildSrcSet = (src: string, widths: readonly number[] = [400, 640, 900, 1280]): string | undefined => {
  try {
    if (new URL(src).hostname !== UNSPLASH_HOST) return undefined
    return widths.map((width) => `${withWidth(src, width)} ${width}w`).join(', ')
  } catch {
    return undefined
  }
}

export const IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#2c1c13"/><circle cx="200" cy="150" r="46" fill="#d4a437" opacity="0.85"/><path d="M188 118c18 14 2 32 18 46" stroke="#2c1c13" stroke-width="6" fill="none" stroke-linecap="round"/></svg>',
  )

import { useState, type ImgHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { buildSrcSet, IMAGE_FALLBACK } from '@/utils/image'

interface SmartImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string
  alt: string
  /** Wrapper classes — controls aspect ratio and rounding. */
  wrapperClassName?: string
  priority?: boolean
}

/** Lazy-loaded responsive image with a shimmer placeholder and graceful fallback. */
export function SmartImage({
  src,
  alt,
  className,
  wrapperClassName,
  priority = false,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  ...rest
}: SmartImageProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = failedSrc === src
  const loaded = loadedSrc === src || failed

  return (
    <div className={cn('relative overflow-hidden bg-espresso-100', wrapperClassName)}>
      {!loaded && <div aria-hidden="true" className="skeleton absolute inset-0" />}
      <img
        src={failed ? IMAGE_FALLBACK : src}
        srcSet={failed ? undefined : buildSrcSet(src)}
        sizes={sizes}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
        className={cn(
          'h-full w-full object-cover transition-all duration-700',
          loaded ? 'scale-100 opacity-100' : 'scale-105 opacity-0',
          className,
        )}
        {...rest}
      />
    </div>
  )
}

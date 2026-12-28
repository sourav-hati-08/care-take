import { useState } from 'react'
import { Sparkles } from 'lucide-react'

// Displays a salon photo with a clean non-SVG fallback if loading fails.
export default function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackLabel = 'Touch Care Studio',
  loading = 'lazy',
}) {
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel}
        className={`flex flex-col items-center justify-center gap-2 bg-sand text-ink-muted ${className}`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand shadow-xs">
          <Sparkles size={20} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <span className="px-4 text-center text-xs font-medium tracking-wide">
          {fallbackLabel}
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setHasError(true)}
      className={className}
    />
  )
}

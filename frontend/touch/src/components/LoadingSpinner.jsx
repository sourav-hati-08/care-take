import { Loader2 } from 'lucide-react'

// Simple accessible loading indicator using Lucide Loader2.
export default function LoadingSpinner({ label = 'Loading...', size = 18, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Loader2
        size={size}
        strokeWidth={1.75}
        aria-hidden="true"
        className="animate-spin shrink-0"
      />
      <span>{label}</span>
    </span>
  )
}

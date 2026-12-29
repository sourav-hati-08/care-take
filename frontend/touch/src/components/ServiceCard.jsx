import { ArrowRight, Clock } from 'lucide-react'
import ImageWithFallback from './ImageWithFallback'
import { formatCurrencyINR, formatDuration } from '../utils/format'

export default function ServiceCard({ service, onBook, buttonLabel = 'Book Now' }) {
  const { name, category, description, price, durationMinutes, image, imageAlt } =
    service

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-border bg-white shadow-xs transition-shadow duration-150 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
        <ImageWithFallback
          src={image}
          alt={imageAlt}
          fallbackLabel={name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        {category && (
          <span className="absolute left-3.5 top-3.5 rounded-full border border-stone-border bg-white/95 px-3 py-1 text-xs font-medium text-ink backdrop-blur-xs">
            {category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div className="space-y-2.5">
          <h3 className="text-lg font-semibold leading-snug text-ink">{name}</h3>
          <p className="text-sm leading-relaxed text-ink-muted">{description}</p>
        </div>

        <div className="space-y-4 border-t border-stone-border pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
              <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
              {formatDuration(durationMinutes)}
            </span>
            <span className="text-lg font-semibold tabular-nums text-ink">
              {formatCurrencyINR(price)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onBook(service)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            {buttonLabel}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  )
}

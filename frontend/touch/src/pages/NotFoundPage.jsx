import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-brand">
        404
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-ink sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
        The page you are looking for does not exist. Return home or browse our
        available salon services.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          to="/services"
          className="inline-flex min-h-11 items-center rounded-xl border border-stone-border bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          View Services
        </Link>
      </div>
    </div>
  )
}

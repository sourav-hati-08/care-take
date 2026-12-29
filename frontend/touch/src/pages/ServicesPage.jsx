import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, RefreshCw, Search } from 'lucide-react'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import ServiceCard from '../components/ServiceCard'
import { fetchActiveServices } from '../api/services'
import { parseApiError } from '../api/errors'

export default function ServicesPage() {
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const loadServices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await fetchActiveServices()
      setServices(list)
    } catch (err) {
      setError(parseApiError(err, 'Unable to load salon services right now.').message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const list = await fetchActiveServices()
        if (active) setServices(list)
      } catch (err) {
        if (active) {
          setError(
            parseApiError(err, 'Unable to load salon services right now.')
              .message,
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    init()
    return () => {
      active = false
    }
  }, [])

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return services
    return services.filter(
      (service) =>
        service.name.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query),
    )
  }, [services, searchQuery])

  const handleBookService = (service) => {
    navigate(`/book?serviceId=${service.id}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Page header */}
      <header className="mb-8 flex flex-col gap-4 border-b border-stone-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">
            Salon Menu
          </p>
          <h1 className="text-2xl font-semibold leading-tight text-ink sm:text-3xl">
            Our Services
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Explore our active hair, skin, nail, and massage services. Every
            appointment uses a fixed 30-minute slot with clear pricing in INR.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-stone-border bg-white px-4 py-2 text-xs font-medium text-ink-muted sm:self-auto">
          <Clock size={15} strokeWidth={1.75} aria-hidden="true" className="text-brand" />
          All services: 30 min each
        </div>
      </header>

      {/* Search control */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">
          {loading
            ? 'Loading active menu...'
            : `Showing ${filteredServices.length} of ${services.length} active service${
                services.length === 1 ? '' : 's'
              }`}
        </p>

        <div className="w-full sm:w-80">
          <label htmlFor="service-search" className="sr-only">
            Search services
          </label>
          <div className="relative">
            <Search
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="service-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search services..."
              className="w-full rounded-xl border border-stone-border bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>
        </div>
      </div>

      {/* Loading / error / empty / grid states */}
      {loading ? (
        <div className="flex min-h-60 items-center justify-center rounded-2xl border border-stone-border bg-white p-8">
          <LoadingSpinner label="Loading salon services..." size={20} className="text-ink-muted" />
        </div>
      ) : error ? (
        <Alert variant="error" title="Could not load services">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadServices}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-status-danger-border bg-white px-3 py-1.5 text-xs font-medium text-status-danger-text transition-colors hover:bg-status-danger-bg"
          >
            <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
            Try again
          </button>
        </Alert>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-stone-border bg-white px-6 py-12 text-center">
          <h2 className="text-xl font-semibold text-ink">
            No active services available
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Check back soon once salon services are published.
          </p>
        </div>
      ) : filteredServices.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onBook={handleBookService}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-border bg-white px-6 py-12 text-center">
          <h2 className="text-xl font-semibold text-ink">
            No matching services found
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Try clearing your search to view all active services.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  )
}

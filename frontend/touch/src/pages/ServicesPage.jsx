import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Search } from 'lucide-react'
import ServiceCard from '../components/ServiceCard'
import { SAMPLE_SERVICES, SERVICE_CATEGORIES } from '../data/services'

export default function ServicesPage() {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const handleBookService = (service) => {
    navigate(`/book?serviceId=${service.id}`)
  }

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return SAMPLE_SERVICES.filter((service) => {
      const matchesCategory =
        activeCategory === 'All' || service.category === activeCategory
      const matchesSearch =
        !query ||
        service.name.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, searchQuery])

  const resetFilters = () => {
    setActiveCategory('All')
    setSearchQuery('')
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
            Explore our six sample salon treatments. Every appointment uses a
            fixed 30-minute slot with clear pricing in INR.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-stone-border bg-white px-4 py-2 text-xs font-medium text-ink-muted sm:self-auto">
          <Clock size={15} strokeWidth={1.75} aria-hidden="true" className="text-brand" />
          All services: 30 min each
        </div>
      </header>

      {/* Filter & search controls */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label="Filter services by category"
          className="flex flex-wrap gap-2"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`min-h-10 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                  isSelected
                    ? 'border-brand bg-brand text-white'
                    : 'border-stone-border bg-white text-ink-muted hover:bg-sand hover:text-ink'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>

        <div className="w-full md:w-72">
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

      {/* Results grid or empty state */}
      {filteredServices.length > 0 ? (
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
            Try clearing your search or choosing another category to see all six
            sample services.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            Reset Filters
          </button>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-ink-muted">
        Showing sample mock services for preview. Live catalogue data and online
        booking will be connected in later development phases.
      </p>
    </div>
  )
}

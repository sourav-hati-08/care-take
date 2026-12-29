import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import Alert from '../components/Alert'
import ImageWithFallback from '../components/ImageWithFallback'
import LoadingSpinner from '../components/LoadingSpinner'
import ServiceCard from '../components/ServiceCard'
import { fetchActiveServices } from '../api/services'
import { parseApiError } from '../api/errors'
import { SALON_INFO } from '../data/salonInfo'

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Explore Services',
    description:
      'Browse our active salon services with clear descriptions, 30-minute durations, and upfront INR pricing.',
    icon: Sparkles,
  },
  {
    step: '02',
    title: 'Pick a Free Time Slot',
    description:
      'Choose a date and an available 30-minute appointment slot shown in India Standard Time (IST).',
    icon: Calendar,
  },
  {
    step: '03',
    title: 'Confirm & Manage',
    description:
      'Reserve your appointment online with instant confirmation and cancel upcoming visits whenever plans change.',
    icon: CalendarCheck2,
  },
]

const WHY_CHOOSE_US = [
  {
    title: 'Fixed 30-Minute Slots',
    description:
      'Predictable single-resource scheduling keeps every visit focused, calm, and easy to plan around your day.',
    icon: Clock,
  },
  {
    title: 'Transparent INR Pricing',
    description:
      'Every service displays its price upfront in whole Indian Rupees with zero surprise add-ons at checkout.',
    icon: IndianRupee,
  },
  {
    title: 'No Double Bookings',
    description:
      'Slots are reserved exclusively for one appointment at a time and protected at the database level.',
    icon: ShieldCheck,
  },
  {
    title: 'Budget-Aware AI Guidance',
    description:
      'Planned AI Beauty Advisor suggestions stay strictly grounded in our live menu and total budget limit.',
    icon: CheckCircle2,
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadServices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await fetchActiveServices()
      setServices(list.slice(0, 3))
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
        if (active) setServices(list.slice(0, 3))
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

  const handleBookService = (service) => {
    navigate(`/book?serviceId=${service.id}`)
  }

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-stone-border bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3.5 py-1.5 text-xs font-medium text-brand">
              <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
              Calm Single-Salon Care · {SALON_INFO.timezoneLabel}
            </span>

            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
              Unhurried salon care, booked in moments.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-muted">
              Touch Care brings hair, skin, nail, and massage services together
              with clear INR pricing and simple 30-minute appointment slots—so
              you can plan your visit without phone calls or guesswork.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                to="/services"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <Calendar size={18} strokeWidth={1.75} aria-hidden="true" />
                Explore &amp; Book Services
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-border bg-white px-6 py-3 text-sm font-medium text-ink transition-colors duration-150 hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                How Booking Works
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-stone-border bg-sand shadow-sm">
              <ImageWithFallback
                src="/images/hero-salon.jpg"
                alt="Warm ivory boutique salon interior with arched mirrors and soft daylight"
                fallbackLabel="Touch Care Salon Interior"
                loading="eager"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Salon Services */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Service Menu
            </p>
            <h2 className="text-2xl font-semibold leading-snug text-ink sm:text-3xl">
              Popular Salon Services
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
              Active services designed around focused 30-minute appointments and
              transparent whole-rupee pricing.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand transition-colors hover:text-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            View all services
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center rounded-2xl border border-stone-border bg-white p-8">
            <LoadingSpinner label="Loading services..." size={20} className="text-ink-muted" />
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
            <p className="text-sm text-ink-muted">
              No active services are available right now. Please check back soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onBook={handleBookService}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. How Appointment Booking Works */}
      <section
        id="how-it-works"
        className="border-y border-stone-border bg-white"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Simple Flow
            </p>
            <h2 className="mt-2 text-2xl font-semibold leading-snug text-ink sm:text-3xl">
              How Appointment Booking Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Three straightforward steps—no confusing bundles, no phone hold
              times, and one service per 30-minute slot.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-stone-border bg-cream p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-serif text-2xl font-semibold tabular-nums text-stone-border">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. AI Beauty Advisor Promotional Section */}
      <section
        id="ai-advisor"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-stone-border bg-brand-soft/65 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-stone-border bg-white shadow-xs">
              <ImageWithFallback
                src="/images/ai-advisor.jpg"
                alt="Warm sunlit salon interior prepared for calm beauty consultations"
                fallbackLabel="AI Beauty Advisor Preview"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white px-3.5 py-1 text-xs font-medium text-brand">
              <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
              Unfinished Feature · Preview Only
            </span>
            <h2 className="text-2xl font-semibold leading-snug text-ink sm:text-3xl">
              Meet the AI Beauty Advisor
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Not sure which services fit your occasion or budget? Soon you will
              be able to describe your preferences in plain language and get up
              to three verified recommendations straight from our live salon
              menu—always within your budget and never auto-booked.
            </p>
            <ul className="grid grid-cols-1 gap-2.5 text-sm text-ink sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <CheckCircle2
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-brand"
                />
                Maximum of 3 real active services
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-brand"
                />
                Combined prices checked against budget
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-brand"
                />
                Plain-language reason for each pick
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-brand"
                />
                You choose when to book
              </li>
            </ul>
            <div className="pt-1">
              <Link
                to="/advisor"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand/25 bg-white px-5 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                Try Advisor Preview
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="border-y border-stone-border bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Designed Around Clarity
            </p>
            <h2 className="mt-2 text-2xl font-semibold leading-snug text-ink sm:text-3xl">
              Why Choose Touch Care
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Built to keep scheduling honest, calm, and dependable for every
              visitor.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-stone-border bg-cream p-5 sm:p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand shadow-xs">
                    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Opening Hours & Contact Information */}
      <section
        id="contact"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-stone-border bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Clock size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-semibold text-ink sm:text-2xl">
                  Opening Hours
                </h2>
                <p className="text-xs text-ink-muted">
                  All schedules shown in {SALON_INFO.timezoneLabel}
                </p>
              </div>
            </div>

            <dl className="mt-6 divide-y divide-stone-border">
              {SALON_INFO.hours.map((entry) => (
                <div
                  key={entry.days}
                  className="flex flex-col justify-between gap-1 py-3.5 text-sm sm:flex-row sm:items-center"
                >
                  <dt className="font-medium text-ink">{entry.days}</dt>
                  <dd className="tabular-nums text-ink-muted">{entry.time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-stone-border bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <MapPin size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-semibold text-ink sm:text-2xl">
                  Contact Information
                </h2>
                <p className="text-xs text-ink-muted">
                  Placeholder studio details — update before launch
                </p>
              </div>
            </div>

            <ul className="mt-6 space-y-4 text-sm text-ink-muted">
              <li className="flex items-start gap-3">
                <MapPin
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-brand"
                />
                <span>{SALON_INFO.address}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-brand"
                />
                <span>{SALON_INFO.phone}</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-brand"
                />
                <span>{SALON_INFO.email}</span>
              </li>
            </ul>

            <div className="mt-6 border-t border-stone-border pt-5">
              <Link
                to="/services"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                View Full Service Menu
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

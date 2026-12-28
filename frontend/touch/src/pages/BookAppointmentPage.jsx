import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  Clock,
  Sparkles,
} from 'lucide-react'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import SlotButton from '../components/SlotButton'
import { SAMPLE_SERVICES } from '../data/services'
import { getMockSlotsForDate } from '../data/mockBookingData'
import {
  addDaysToISTDate,
  formatCurrencyINR,
  formatDateIST,
  formatDuration,
  getTodayIST,
} from '../utils/format'

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams()
  const preselectedId = searchParams.get('serviceId')
  const todayIST = getTodayIST()
  const defaultDate = addDaysToISTDate(todayIST, 1)

  const initialServiceId = SAMPLE_SERVICES.some((s) => s.id === preselectedId)
    ? preselectedId
    : ''

  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId)
  const [selectedDate, setSelectedDate] = useState(defaultDate)
  const [selectedSlotId, setSelectedSlotId] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  const selectedService = useMemo(
    () => SAMPLE_SERVICES.find((s) => s.id === selectedServiceId) || null,
    [selectedServiceId],
  )

  const slots = useMemo(
    () => getMockSlotsForDate(selectedDate),
    [selectedDate],
  )

  const availableCount = useMemo(
    () => slots.filter((slot) => slot.available).length,
    [slots],
  )

  const selectedSlot = useMemo(
    () => slots.find((slot) => slot.id === selectedSlotId) || null,
    [slots, selectedSlotId],
  )

  const handleServiceChange = (event) => {
    setSelectedServiceId(event.target.value)
    setErrors((prev) => ({ ...prev, service: '' }))
    setConfirmation(null)
  }

  const handleDateChange = (event) => {
    setSelectedDate(event.target.value)
    setSelectedSlotId('')
    setErrors((prev) => ({ ...prev, date: '', slot: '' }))
    setConfirmation(null)
  }

  const handleSlotSelect = (slotId) => {
    setSelectedSlotId(slotId)
    setErrors((prev) => ({ ...prev, slot: '' }))
    setConfirmation(null)
  }

  const handleConfirmBooking = (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!selectedService) {
      nextErrors.service = 'Please select a salon service.'
    }
    if (!selectedDate || selectedDate < todayIST) {
      nextErrors.date = 'Please choose today or a future date in IST.'
    }
    if (!selectedSlot || !selectedSlot.available) {
      nextErrors.slot = 'Please pick an available 30-minute time slot.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSubmitting(true)

    // Simulated frontend preview only — real booking uses DB partial unique index.
    setTimeout(() => {
      setIsSubmitting(false)
      setConfirmation({
        serviceName: selectedService.name,
        servicePrice: selectedService.price,
        durationMinutes: selectedService.durationMinutes,
        date: selectedDate,
        timeLabel: selectedSlot.label,
      })
    }, 600)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 flex flex-col gap-4 border-b border-stone-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">
            Schedule Visit
          </p>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
            Book an Appointment
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Choose one service, a date, and an open 30-minute slot in India
            Standard Time (IST).
          </p>
        </div>

        <Link
          to="/my-appointments"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-stone-border bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:self-auto"
        >
          <CalendarCheck2 size={16} strokeWidth={1.75} aria-hidden="true" />
          My Appointments
        </Link>
      </header>

      <Alert variant="info" className="mb-8">
        Preview mode — time slots and confirmations use temporary mock data.
        Live slot availability and database-level booking protection connect in
        later phases.
      </Alert>

      {confirmation ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-status-success-border bg-white p-6 text-center shadow-xs sm:p-8">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-status-success-bg text-status-success-text">
            <CalendarCheck2 size={24} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-semibold text-ink">
            Booking Preview Confirmed
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Your selection passed preview validation. No database booking was
            created yet.
          </p>

          <dl className="mt-6 divide-y divide-stone-border rounded-xl border border-stone-border bg-cream px-4 text-left text-sm">
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Service</dt>
              <dd className="font-medium text-ink">{confirmation.serviceName}</dd>
            </div>
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Date</dt>
              <dd className="font-medium text-ink">
                {formatDateIST(confirmation.date)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Time Slot</dt>
              <dd className="font-medium tabular-nums text-ink">
                {confirmation.timeLabel} IST ({formatDuration(confirmation.durationMinutes)})
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Price</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatCurrencyINR(confirmation.servicePrice)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/my-appointments"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              View My Appointments
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null)
                setSelectedSlotId('')
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-border bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              Book Another Slot
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleConfirmBooking}
          noValidate
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left column: service, date, and slots */}
          <div className="space-y-6 lg:col-span-8">
            {/* Step 1: Service */}
            <section className="rounded-2xl border border-stone-border bg-white p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-ink">
                  1. Select a Service
                </h2>
                <Link
                  to="/advisor"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-dark"
                >
                  <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
                  Need help choosing?
                </Link>
              </div>

              <label
                htmlFor="booking-service"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Salon service
              </label>
              <select
                id="booking-service"
                value={selectedServiceId}
                onChange={handleServiceChange}
                aria-invalid={Boolean(errors.service)}
                className="w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
              >
                <option value="">Choose a service...</option>
                {SAMPLE_SERVICES.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} — {formatCurrencyINR(service.price)} (
                    {formatDuration(service.durationMinutes)})
                  </option>
                ))}
              </select>
              {errors.service && (
                <p className="mt-1.5 text-xs text-status-danger-text">
                  {errors.service}
                </p>
              )}

              {selectedService && (
                <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-stone-border bg-cream p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <span className="inline-flex rounded-full border border-stone-border bg-white px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                      {selectedService.category}
                    </span>
                    <p className="font-medium text-ink">{selectedService.name}</p>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {selectedService.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4 border-t border-stone-border pt-3 sm:flex-col sm:items-end sm:gap-1 sm:border-t-0 sm:pt-0">
                    <span className="text-lg font-semibold tabular-nums text-ink">
                      {formatCurrencyINR(selectedService.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                      {formatDuration(selectedService.durationMinutes)}
                    </span>
                  </div>
                </div>
              )}
            </section>

            {/* Step 2: Date & Time Slots */}
            <section className="rounded-2xl border border-stone-border bg-white p-5 sm:p-6">
              <h2 className="mb-4 text-xl font-semibold text-ink">
                2. Choose Date &amp; Time Slot
              </h2>

              <div className="mb-6 max-w-xs">
                <label
                  htmlFor="booking-date"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Appointment date (IST)
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={todayIST}
                  value={selectedDate}
                  onChange={handleDateChange}
                  aria-invalid={Boolean(errors.date)}
                  className="w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
                {errors.date && (
                  <p className="mt-1.5 text-xs text-status-danger-text">
                    {errors.date}
                  </p>
                )}
              </div>

              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">
                  Available 30-minute slots ({formatDateIST(selectedDate)})
                </p>
                <span className="text-xs text-ink-muted">
                  {availableCount} open · times in IST
                </span>
              </div>

              {availableCount > 0 ? (
                <div
                  role="group"
                  aria-label="Available appointment time slots"
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
                >
                  {slots.map((slot) => (
                    <SlotButton
                      key={slot.id}
                      timeLabel={slot.label}
                      available={slot.available}
                      selected={selectedSlotId === slot.id}
                      onSelect={() => handleSlotSelect(slot.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-stone-border bg-cream px-5 py-8 text-center">
                  <Calendar
                    size={22}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="mx-auto text-ink-muted"
                  />
                  <p className="mt-2 text-sm font-medium text-ink">
                    No open slots left for this date
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Please pick another upcoming date in IST.
                  </p>
                </div>
              )}

              {errors.slot && (
                <p className="mt-2 text-xs text-status-danger-text">
                  {errors.slot}
                </p>
              )}

              <p className="mt-4 text-xs text-ink-muted">
                Crossed-out slots simulate already booked or past times.
              </p>
            </section>
          </div>

          {/* Right column: Booking summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-stone-border bg-white p-5 shadow-xs sm:p-6">
              <h2 className="text-xl font-semibold text-ink">
                Booking Summary
              </h2>

              <dl className="mt-5 divide-y divide-stone-border text-sm">
                <div className="flex justify-between gap-3 py-3">
                  <dt className="text-ink-muted">Service</dt>
                  <dd className="text-right font-medium text-ink">
                    {selectedService ? selectedService.name : 'Not selected'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="text-ink-muted">Duration</dt>
                  <dd className="font-medium text-ink">
                    {selectedService
                      ? formatDuration(selectedService.durationMinutes)
                      : '30 min'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="text-ink-muted">Date</dt>
                  <dd className="text-right font-medium text-ink">
                    {selectedDate ? formatDateIST(selectedDate) : 'Not selected'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="text-ink-muted">Time Slot</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {selectedSlot ? `${selectedSlot.label} IST` : 'Not selected'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 pt-4">
                  <dt className="font-semibold text-ink">Total Price</dt>
                  <dd className="text-xl font-semibold tabular-nums text-ink">
                    {selectedService
                      ? formatCurrencyINR(selectedService.price)
                      : '₹0'}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <LoadingSpinner label="Confirming preview..." size={16} />
                ) : (
                  <>
                    <CalendarCheck2 size={17} strokeWidth={1.75} aria-hidden="true" />
                    Confirm Booking
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs text-ink-muted">
                Pay at the salon. One service per 30-minute booking.
              </p>
            </div>
          </aside>
        </form>
      )}
    </div>
  )
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  Clock,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import SlotButton from '../components/SlotButton'
import { fetchActiveServices } from '../api/services'
import { fetchAvailableSlots } from '../api/slots'
import { createAppointment } from '../api/appointments'
import { parseApiError } from '../api/errors'
import {
  formatCurrencyINR,
  formatDateFromISOIST,
  formatDateIST,
  formatDuration,
  formatTimeIST,
  getTodayIST,
} from '../utils/format'

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams()
  const preselectedId = searchParams.get('serviceId') || ''
  const todayIST = getTodayIST()

  const [services, setServices] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState('')

  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [selectedDate, setSelectedDate] = useState(todayIST)

  const [slots, setSlots] = useState([])
  const [slotsLoading, setSlotsLoading] = useState(true)
  const [slotsError, setSlotsError] = useState('')
  const [selectedSlotId, setSelectedSlotId] = useState('')

  const [fieldErrors, setFieldErrors] = useState({})
  const [bookingError, setBookingError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  const loadServices = useCallback(async () => {
    setServicesLoading(true)
    setServicesError('')
    try {
      const list = await fetchActiveServices()
      setServices(list)
      if (preselectedId && list.some((s) => s.id === preselectedId)) {
        setSelectedServiceId(preselectedId)
      }
    } catch (err) {
      setServicesError(
        parseApiError(err, 'Unable to load salon services right now.').message,
      )
    } finally {
      setServicesLoading(false)
    }
  }, [preselectedId])

  const loadSlots = useCallback(async (dateValue) => {
    if (!dateValue) {
      setSlots([])
      setSlotsLoading(false)
      return
    }
    setSlotsLoading(true)
    setSlotsError('')
    try {
      const list = await fetchAvailableSlots(dateValue)
      setSlots(list)
    } catch (err) {
      setSlots([])
      setSlotsError(
        parseApiError(err, 'Unable to load available time slots right now.')
          .message,
      )
    } finally {
      setSlotsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function initServices() {
      try {
        const list = await fetchActiveServices()
        if (!active) return
        setServices(list)
        if (preselectedId && list.some((s) => s.id === preselectedId)) {
          setSelectedServiceId(preselectedId)
        }
      } catch (err) {
        if (active) {
          setServicesError(
            parseApiError(err, 'Unable to load salon services right now.')
              .message,
          )
        }
      } finally {
        if (active) setServicesLoading(false)
      }
    }
    initServices()
    return () => {
      active = false
    }
  }, [preselectedId])

  useEffect(() => {
    if (!selectedDate) return undefined
    let active = true
    async function initSlots() {
      try {
        const list = await fetchAvailableSlots(selectedDate)
        if (active) {
          setSlots(list)
          setSlotsError('')
        }
      } catch (err) {
        if (active) {
          setSlots([])
          setSlotsError(
            parseApiError(err, 'Unable to load available time slots right now.')
              .message,
          )
        }
      } finally {
        if (active) setSlotsLoading(false)
      }
    }
    initSlots()
    return () => {
      active = false
    }
  }, [selectedDate])

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId],
  )

  const selectedSlot = useMemo(
    () => slots.find((slot) => slot.id === selectedSlotId) || null,
    [slots, selectedSlotId],
  )

  const handleServiceChange = (event) => {
    setSelectedServiceId(event.target.value)
    setFieldErrors((prev) => ({ ...prev, service: '' }))
    setBookingError('')
  }

  const handleDateChange = (event) => {
    const nextDate = event.target.value
    setSelectedDate(nextDate)
    setSelectedSlotId('')
    setSlotsError('')
    setSlotsLoading(Boolean(nextDate))
    if (!nextDate) setSlots([])
    setFieldErrors((prev) => ({ ...prev, date: '', slot: '' }))
    setBookingError('')
  }

  const handleSlotSelect = (slotId) => {
    setSelectedSlotId(slotId)
    setFieldErrors((prev) => ({ ...prev, slot: '' }))
    setBookingError('')
  }

  const handleConfirmBooking = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = {}
    if (!selectedService) {
      nextErrors.service = 'Please select a salon service.'
    }
    if (!selectedDate || selectedDate < todayIST) {
      nextErrors.date = 'Please choose today or a future date in IST.'
    }
    if (!selectedSlot) {
      nextErrors.slot = 'Please pick an available 30-minute time slot.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      return
    }

    setIsSubmitting(true)
    setBookingError('')

    try {
      const created = await createAppointment({
        serviceId: selectedService.id,
        slotId: selectedSlot.id,
      })
      setConfirmation(created)
      setSelectedSlotId('')
      // Refresh slot availability immediately after a successful booking
      await loadSlots(selectedDate)
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to book this slot. Please try again.')
      setBookingError(parsed.message)

      // On conflict (409 — another customer took the slot or slot disabled), refresh slots
      if (parsed.status === 409) {
        setSelectedSlotId('')
        await loadSlots(selectedDate)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBookAnother = async () => {
    setConfirmation(null)
    setSelectedSlotId('')
    setBookingError('')
    await loadSlots(selectedDate)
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

      {bookingError && (
        <Alert variant="error" title="Could not complete booking" className="mb-6">
          {bookingError}
        </Alert>
      )}

      {confirmation ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-status-success-border bg-white p-6 text-center shadow-xs sm:p-8">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-status-success-bg text-status-success-text">
            <CalendarCheck2 size={24} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-semibold text-ink">
            Appointment Confirmed
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Your 30-minute slot has been reserved. Available times have been
            refreshed.
          </p>

          <dl className="mt-6 divide-y divide-stone-border rounded-xl border border-stone-border bg-cream px-4 text-left text-sm">
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Service</dt>
              <dd className="font-medium text-ink">{confirmation.serviceName}</dd>
            </div>
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Date</dt>
              <dd className="font-medium text-ink">
                {confirmation.startAt
                  ? formatDateFromISOIST(confirmation.startAt)
                  : formatDateIST(selectedDate)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Time Slot</dt>
              <dd className="font-medium tabular-nums text-ink">
                {confirmation.startAt
                  ? `${formatTimeIST(confirmation.startAt)} IST`
                  : 'Scheduled'}{' '}
                ({formatDuration(confirmation.durationMinutes || 30)})
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-3">
              <dt className="text-ink-muted">Price</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatCurrencyINR(confirmation.price)}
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
              onClick={handleBookAnother}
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

              {servicesLoading ? (
                <div className="py-4">
                  <LoadingSpinner label="Loading services..." size={18} className="text-sm text-ink-muted" />
                </div>
              ) : servicesError ? (
                <Alert variant="error" title="Could not load services">
                  <p>{servicesError}</p>
                  <button
                    type="button"
                    onClick={loadServices}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-status-danger-border bg-white px-3 py-1.5 text-xs font-medium text-status-danger-text hover:bg-status-danger-bg"
                  >
                    <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
                    Try again
                  </button>
                </Alert>
              ) : services.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No active services are available to book right now.
                </p>
              ) : (
                <>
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
                    aria-invalid={Boolean(fieldErrors.service)}
                    className="w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                  >
                    <option value="">Choose a service...</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} — {formatCurrencyINR(service.price)} (
                        {formatDuration(service.durationMinutes)})
                      </option>
                    ))}
                  </select>
                  {fieldErrors.service && (
                    <p className="mt-1.5 text-xs text-status-danger-text">
                      {fieldErrors.service}
                    </p>
                  )}

                  {selectedService && (
                    <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-stone-border bg-cream p-4 sm:flex-row sm:items-center">
                      <div className="space-y-1">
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
                </>
              )}
            </section>

            {/* Step 2: Date & Time Slots */}
            <section className="rounded-2xl border border-stone-border bg-white p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-ink">
                  2. Choose Date &amp; Time Slot
                </h2>
                <button
                  type="button"
                  disabled={slotsLoading}
                  onClick={() => loadSlots(selectedDate)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-border bg-white px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-sand hover:text-ink disabled:opacity-60"
                >
                  <RefreshCw size={13} strokeWidth={1.75} aria-hidden="true" />
                  Refresh slots
                </button>
              </div>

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
                  aria-invalid={Boolean(fieldErrors.date)}
                  className="w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
                <p className="mt-1.5 text-xs text-ink-muted">
                  Times are shown in India Standard Time (IST).
                </p>
                {fieldErrors.date && (
                  <p className="mt-1 text-xs text-status-danger-text">
                    {fieldErrors.date}
                  </p>
                )}
              </div>

              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">
                  Available 30-minute slots ({formatDateIST(selectedDate)})
                </p>
                {!slotsLoading && !slotsError && (
                  <span className="text-xs text-ink-muted">
                    {slots.length} open
                  </span>
                )}
              </div>

              {slotsLoading ? (
                <div className="flex min-h-28 items-center justify-center rounded-xl border border-stone-border bg-cream px-4 py-8">
                  <LoadingSpinner label="Checking available slots..." size={18} className="text-sm text-ink-muted" />
                </div>
              ) : slotsError ? (
                <Alert variant="error" title="Could not load time slots">
                  <p>{slotsError}</p>
                  <button
                    type="button"
                    onClick={() => loadSlots(selectedDate)}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-status-danger-border bg-white px-3 py-1.5 text-xs font-medium text-status-danger-text hover:bg-status-danger-bg"
                  >
                    <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
                    Try again
                  </button>
                </Alert>
              ) : slots.length > 0 ? (
                <div
                  role="group"
                  aria-label="Available appointment time slots"
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
                >
                  {slots.map((slot) => (
                    <SlotButton
                      key={slot.id}
                      timeLabel={formatTimeIST(slot.startAt)}
                      available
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

              {fieldErrors.slot && (
                <p className="mt-2 text-xs text-status-danger-text">
                  {fieldErrors.slot}
                </p>
              )}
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
                    {selectedSlot
                      ? `${formatTimeIST(selectedSlot.startAt)} IST`
                      : 'Not selected'}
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
                disabled={isSubmitting || servicesLoading || slotsLoading}
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <LoadingSpinner label="Booking appointment..." size={16} />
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

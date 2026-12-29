import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Clock, RefreshCw } from 'lucide-react'
import Alert from '../components/Alert'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import { cancelAppointment, fetchMyAppointments } from '../api/appointments'
import { parseApiError } from '../api/errors'
import {
  formatCurrencyINR,
  formatDateFromISOIST,
  formatDuration,
  formatTimeIST,
} from '../utils/format'

function canCancelAppointment(appointment) {
  if (appointment.status !== 'booked') return false
  if (!appointment.startAt) return false
  return new Date(appointment.startAt).getTime() > Date.now()
}

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('upcoming')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancellingId, setCancellingId] = useState('')
  const [notice, setNotice] = useState(null)

  const loadAppointments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await fetchMyAppointments()
      setAppointments(list)
    } catch (err) {
      setError(
        parseApiError(err, 'Unable to load your appointments right now.')
          .message,
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const list = await fetchMyAppointments()
        if (active) setAppointments(list)
      } catch (err) {
        if (active) {
          setError(
            parseApiError(err, 'Unable to load your appointments right now.')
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

  const upcomingAppointments = useMemo(
    () => appointments.filter((appt) => appt.status === 'booked'),
    [appointments],
  )

  const previousAppointments = useMemo(
    () => appointments.filter((appt) => appt.status !== 'booked'),
    [appointments],
  )

  const visibleList =
    activeTab === 'upcoming' ? upcomingAppointments : previousAppointments

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancellingId) return

    const target = cancelTarget
    setCancellingId(target.id)
    setNotice(null)

    try {
      await cancelAppointment(target.id)
      setCancelTarget(null)
      setNotice({
        variant: 'success',
        title: 'Appointment cancelled',
        message: `"${target.serviceName}" has been cancelled and the time slot is now available again.`,
      })
      await loadAppointments()
    } catch (err) {
      const parsed = parseApiError(
        err,
        'Unable to cancel this appointment. Please try again.',
      )
      setCancelTarget(null)
      setNotice({
        variant: 'error',
        title: 'Could not cancel appointment',
        message: parsed.message,
      })
      await loadAppointments()
    } finally {
      setCancellingId('')
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 flex flex-col gap-4 border-b border-stone-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">
            Your Visits
          </p>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
            My Appointments
          </h1>
          <p className="text-sm text-ink-muted sm:text-base">
            Review upcoming bookings, past history, and cancel upcoming slots
            before they start.
          </p>
        </div>

        <Link
          to="/book"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:self-auto"
        >
          <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
          Book New Slot
        </Link>
      </header>

      {notice && (
        <Alert
          variant={notice.variant}
          title={notice.title}
          className="mb-6"
        >
          {notice.message}
        </Alert>
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Appointment views"
        className="mb-6 flex flex-wrap gap-2 border-b border-stone-border pb-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upcoming'}
          onClick={() => setActiveTab('upcoming')}
          className={`min-h-10 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
            activeTab === 'upcoming'
              ? 'border-brand bg-brand text-white'
              : 'border-stone-border bg-white text-ink-muted hover:bg-sand hover:text-ink'
          }`}
        >
          Upcoming ({upcomingAppointments.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'previous'}
          onClick={() => setActiveTab('previous')}
          className={`min-h-10 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
            activeTab === 'previous'
              ? 'border-brand bg-brand text-white'
              : 'border-stone-border bg-white text-ink-muted hover:bg-sand hover:text-ink'
          }`}
        >
          Previous ({previousAppointments.length})
        </button>
      </div>

      {/* Loading / error / list / empty states */}
      {loading ? (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-stone-border bg-white p-8">
          <LoadingSpinner label="Loading your appointments..." size={20} className="text-ink-muted" />
        </div>
      ) : error ? (
        <Alert variant="error" title="Could not load appointments">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadAppointments}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-status-danger-border bg-white px-3 py-1.5 text-xs font-medium text-status-danger-text hover:bg-status-danger-bg"
          >
            <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
            Try again
          </button>
        </Alert>
      ) : visibleList.length > 0 ? (
        <div className="space-y-4">
          {visibleList.map((appointment) => {
            const allowCancel = canCancelAppointment(appointment)
            const isCancelling = cancellingId === appointment.id

            return (
              <article
                key={appointment.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-stone-border bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={appointment.status} />
                  </div>

                  <h2 className="font-sans text-lg font-semibold text-ink">
                    {appointment.serviceName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={15} strokeWidth={1.75} aria-hidden="true" />
                      {appointment.startAt
                        ? formatDateFromISOIST(appointment.startAt)
                        : 'Date unavailable'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock size={15} strokeWidth={1.75} aria-hidden="true" />
                      {appointment.startAt
                        ? `${formatTimeIST(appointment.startAt)} IST`
                        : 'Time unavailable'}{' '}
                      ({formatDuration(appointment.durationMinutes || 30)})
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-stone-border pt-4 sm:flex-col sm:items-end sm:gap-3 sm:border-t-0 sm:pt-0">
                  <span className="text-lg font-semibold tabular-nums text-ink">
                    {formatCurrencyINR(appointment.price)}
                  </span>

                  {allowCancel && (
                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => setCancelTarget(appointment)}
                      className="inline-flex min-h-10 items-center justify-center rounded-xl border border-status-danger-border bg-white px-4 py-2 text-sm font-medium text-status-danger-text transition-colors hover:bg-status-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isCancelling ? (
                        <LoadingSpinner label="Cancelling..." size={15} />
                      ) : (
                        'Cancel Appointment'
                      )}
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-border bg-white px-6 py-14 text-center">
          <Calendar
            size={28}
            strokeWidth={1.75}
            aria-hidden="true"
            className="mx-auto text-ink-muted"
          />
          <h2 className="mt-3 text-xl font-semibold text-ink">
            {activeTab === 'upcoming'
              ? 'No upcoming appointments'
              : 'No previous appointments'}
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            {activeTab === 'upcoming'
              ? 'Ready for your next 30-minute salon visit? Browse available services to book.'
              : 'Completed and cancelled appointments will appear here.'}
          </p>
          {activeTab === 'upcoming' && (
            <Link
              to="/book"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
            >
              Book an Appointment
            </Link>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this appointment?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel "${cancelTarget.serviceName}" on ${formatDateFromISOIST(cancelTarget.startAt)} at ${formatTimeIST(cancelTarget.startAt)} IST? Cancelling immediately frees this slot for other customers.`
            : ''
        }
        confirmLabel={cancellingId ? 'Cancelling...' : 'Yes, Cancel Appointment'}
        cancelLabel="Keep Appointment"
        confirmVariant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => {
          if (!cancellingId) setCancelTarget(null)
        }}
      />
    </div>
  )
}

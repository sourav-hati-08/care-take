import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarDays, Check, Clock3, DollarSign, LayoutDashboard, Plus, RefreshCw, Scissors, Settings2, Users, X } from 'lucide-react'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import { parseApiError } from '../api/errors'
import { createAdminSlots, fetchAdminAppointments, fetchAdminServices, fetchAdminSlots, fetchAdminStats, saveAdminService, setAdminAppointmentStatus, setAdminSlotActive } from '../api/admin'
import { formatCurrencyINR, formatDateFromISOIST, formatDateIST, formatTimeIST, getTodayIST } from '../utils/format'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'services', label: 'Services', icon: Scissors },
  { id: 'slots', label: 'Availability', icon: Clock3 },
]
const inputClass = 'w-full rounded-xl border border-stone-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'
const buttonClass = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60'

function todayIST() { return getTodayIST() }

function canMarkAppointmentCompleted(appointment) {
  return Boolean(appointment.endAt) && new Date(appointment.endAt).getTime() <= Date.now()
}

function Empty({ title, children }) {
  return <div className="rounded-xl border border-dashed border-stone-border bg-cream px-5 py-10 text-center"><p className="text-sm font-semibold text-ink">{title}</p><p className="mt-1 text-sm text-ink-muted">{children}</p></div>
}

function Metric({ label, value, detail, icon: Icon }) {
  return <article className="rounded-2xl border border-stone-border bg-white p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-sm text-ink-muted">{label}</p><p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{value}</p><p className="mt-1 text-xs text-ink-muted">{detail}</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon size={19} strokeWidth={1.75} /></span></div></article>
}

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [services, setServices] = useState([])
  const [slots, setSlots] = useState([])
  const [date, setDate] = useState(todayIST)
  const [status, setStatus] = useState('')
  const [serviceStatus, setServiceStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [serviceForm, setServiceForm] = useState(null)
  const [slotForm, setSlotForm] = useState({ date: todayIST(), startTime: '10:00', endTime: '18:00' })

  const loadDashboard = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [nextStats, nextAppointments, nextServices, nextSlots] = await Promise.all([
        fetchAdminStats(), fetchAdminAppointments({ date, ...(status ? { status } : {}) }),
        fetchAdminServices(serviceStatus || undefined), fetchAdminSlots(date),
      ])
      setStats(nextStats); setAppointments(nextAppointments); setServices(nextServices); setSlots(nextSlots)
    } catch (err) { setError(parseApiError(err, 'Could not load admin information.').message) }
    finally { setLoading(false) }
  }, [date, status, serviceStatus])

  useEffect(() => {
    const timer = window.setTimeout(() => { loadDashboard() }, 0)
    return () => window.clearTimeout(timer)
  }, [loadDashboard])

  const todayAppointments = useMemo(() => appointments.filter((item) => item.status === 'booked'), [appointments])

  async function mutate(action, successMessage) {
    setSaving(true); setError(''); setNotice('')
    try { await action(); setNotice(successMessage); await loadDashboard() }
    catch (err) { setError(parseApiError(err, 'That change could not be saved.').message) }
    finally { setSaving(false) }
  }

  async function submitService(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const payload = { name: values.name.trim(), description: values.description.trim(), price: Number(values.price), imageUrl: values.imageUrl.trim(), isActive: values.isActive === 'on' }
    await mutate(async () => { await saveAdminService(payload, serviceForm?.id); setServiceForm(null) }, serviceForm?.id ? 'Service updated.' : 'Service created.')
  }

  async function submitSlots(event) {
    event.preventDefault()
    await mutate(async () => {
      const result = await createAdminSlots(slotForm)
      setNotice(result.message || 'Availability updated.')
    }, 'Availability updated.')
  }

  return <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Touch Care · Admin</p><h1 className="mt-2 text-3xl font-semibold">Salon dashboard</h1><p className="mt-2 text-sm text-ink-muted">Manage appointments, services, and 30 minute availability.</p></div>
      <button type="button" onClick={loadDashboard} disabled={loading} className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-stone-border bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sand sm:self-auto"><RefreshCw size={16} />Refresh</button>
    </div>

    <div className="mt-7 flex gap-2 overflow-x-auto border-b border-stone-border pb-2" role="tablist" aria-label="Admin dashboard sections">
      {TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-medium ${tab === id ? 'bg-brand-soft text-brand' : 'text-ink-muted hover:bg-sand'}`}><Icon size={16} />{label}</button>)}
    </div>

    {error && <Alert variant="error" className="mt-5">{error}</Alert>}
    {notice && <Alert variant="success" className="mt-5">{notice}</Alert>}
    {loading && !stats ? <div className="flex justify-center py-20"><LoadingSpinner label="Loading dashboard..." /></div> : <>
      {tab === 'overview' && <section className="mt-6 space-y-6">
        {stats && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Today’s appointments" value={stats.todaysAppointments} detail={`IST · ${formatDateIST(stats.todayDate)}`} icon={CalendarDays} />
          <Metric label="Booked appointments" value={stats.bookedAppointments} detail={`${stats.totalAppointments} total records`} icon={Users} />
          <Metric label="Completed revenue" value={formatCurrencyINR(stats.completedRevenue)} detail={`${stats.completedAppointments} completed`} icon={DollarSign} />
          <Metric label="Active services" value={stats.activeServices} detail={`${stats.inactiveServices} inactive`} icon={Scissors} />
        </div>}
        <section className="rounded-2xl border border-stone-border bg-white p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Today’s bookings</h2><p className="mt-1 text-sm text-ink-muted">Appointments scheduled for {formatDateIST(date)}.</p></div><button type="button" onClick={() => setTab('appointments')} className="text-sm font-semibold text-brand hover:text-brand-dark">Manage appointments</button></div>
          {loading ? <div className="py-8"><LoadingSpinner label="Refreshing bookings..." /></div> : todayAppointments.length === 0 ? <div className="mt-5"><Empty title="No appointments for this day">Choose another date under Appointments to review bookings.</Empty></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[780px] text-left text-sm"><thead className="bg-sand text-xs uppercase tracking-wide text-ink-muted"><tr><th className="rounded-l-lg px-3 py-3">Time</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Service</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Status</th><th className="sticky right-0 rounded-r-lg bg-sand px-3 py-3">Actions</th></tr></thead><tbody className="divide-y divide-stone-border">{todayAppointments.slice(0, 6).map((item) => <tr key={item.id}><td className="px-3 py-3 font-medium">{formatTimeIST(item.startAt)} IST</td><td className="px-3 py-3">{item.customer?.name || 'Customer'}<span className="block text-xs text-ink-muted">{item.customer?.phone || item.customer?.email || ''}</span></td><td className="px-3 py-3">{item.serviceName}</td><td className="px-3 py-3">{formatCurrencyINR(item.price)}</td><td className="px-3 py-3"><StatusBadge status={item.status} /></td><td className="sticky right-0 bg-white px-3 py-3"><button type="button" disabled={saving || !canMarkAppointmentCompleted(item)} title={canMarkAppointmentCompleted(item) ? 'Mark appointment completed' : 'Available after the appointment slot ends'} onClick={() => mutate(() => setAdminAppointmentStatus(item.id, 'completed'), 'Appointment marked completed.')} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-status-success-border bg-status-success-bg px-3 text-xs font-semibold text-status-success-text disabled:cursor-not-allowed disabled:opacity-60"><Check size={14} />Mark completed</button></td></tr>)}</tbody></table></div>}
        </section>
      </section>}

      {tab === 'appointments' && <section className="mt-6 rounded-2xl border border-stone-border bg-white p-5 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-xl font-semibold">Appointments</h2><p className="mt-1 text-sm text-ink-muted">Filter by salon date and booking status.</p></div><div className="grid grid-cols-2 gap-3"><label className="text-xs font-medium text-ink-muted">Date (IST)<input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} mt-1`} /></label><label className="text-xs font-medium text-ink-muted">Status<select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} mt-1`}><option value="">All statuses</option><option value="booked">Booked</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label></div></div>
        {loading ? <div className="py-10"><LoadingSpinner label="Loading appointments..." /></div> : appointments.length === 0 ? <div className="mt-5"><Empty title="No appointments found">Try another date or status filter.</Empty></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-sand text-xs uppercase tracking-wide text-ink-muted"><tr><th className="rounded-l-lg px-3 py-3">Appointment</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Service</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Status</th><th className="sticky right-0 rounded-r-lg bg-sand px-3 py-3">Actions</th></tr></thead><tbody className="divide-y divide-stone-border">{appointments.map((item) => <tr key={item.id}><td className="px-3 py-3 font-medium">{formatDateFromISOIST(item.startAt)}<span className="block text-xs text-ink-muted">{formatTimeIST(item.startAt)} IST · 30 min</span></td><td className="px-3 py-3">{item.customer?.name || 'Customer'}<span className="block text-xs text-ink-muted">{item.customer?.email || ''}{item.customer?.phone ? ` · ${item.customer.phone}` : ''}</span></td><td className="px-3 py-3">{item.serviceName}</td><td className="px-3 py-3">{formatCurrencyINR(item.price)}</td><td className="px-3 py-3"><StatusBadge status={item.status} /></td><td className="sticky right-0 bg-white px-3 py-3">{item.status === 'booked' ? <div className="flex flex-col gap-2"><button type="button" disabled={saving || !canMarkAppointmentCompleted(item)} title={canMarkAppointmentCompleted(item) ? 'Mark appointment completed' : 'Available after the appointment slot ends'} onClick={() => mutate(() => setAdminAppointmentStatus(item.id, 'completed'), 'Appointment marked completed.')} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-status-success-border bg-status-success-bg px-3 text-xs font-semibold text-status-success-text disabled:cursor-not-allowed disabled:opacity-60"><Check size={14} />Mark completed</button><button type="button" disabled={saving} onClick={() => { if (window.confirm('Cancel this appointment?')) mutate(() => setAdminAppointmentStatus(item.id, 'cancelled'), 'Appointment cancelled.') }} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-status-danger-border px-2.5 text-xs font-medium text-status-danger-text disabled:opacity-40"><X size={14} />Cancel</button></div> : <span className="text-xs text-ink-muted">Final</span>}</td></tr>)}</tbody></table></div>}
      </section>}

      {tab === 'services' && <section className="mt-6 rounded-2xl border border-stone-border bg-white p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Services</h2><p className="mt-1 text-sm text-ink-muted">Update prices and descriptions; past bookings keep their original details.</p></div><button type="button" onClick={() => setServiceForm({})} className={buttonClass}><Plus size={16} />Add service</button></div><div className="mt-4 flex items-center gap-3"><label className="text-xs font-medium text-ink-muted">Show<select value={serviceStatus} onChange={(e) => setServiceStatus(e.target.value)} className={`${inputClass} mt-1`}><option value="">All services</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label></div>
        {serviceForm && <form onSubmit={submitService} className="mt-5 grid gap-3 rounded-xl border border-stone-border bg-cream p-4 sm:grid-cols-2"><h3 className="text-base font-semibold sm:col-span-2">{serviceForm.id ? 'Edit service' : 'Add service'}</h3><label className="text-xs font-medium">Name<input name="name" required minLength="2" maxLength="100" defaultValue={serviceForm.name || ''} className={`${inputClass} mt-1`} /></label><label className="text-xs font-medium">Price (₹)<input name="price" type="number" required min="0" step="1" defaultValue={serviceForm.price ?? ''} className={`${inputClass} mt-1`} /></label><label className="text-xs font-medium sm:col-span-2">Description<textarea name="description" required minLength="5" maxLength="600" rows="3" defaultValue={serviceForm.description || ''} className={`${inputClass} mt-1`} /></label><label className="text-xs font-medium sm:col-span-2">Image URL (optional)<input name="imageUrl" defaultValue={serviceForm.imageUrl || ''} placeholder="/images/service.jpg" className={`${inputClass} mt-1`} /></label><label className="flex items-center gap-2 text-sm sm:col-span-2"><input name="isActive" type="checkbox" defaultChecked={serviceForm.isActive ?? true} className="accent-brand" />Available for customer bookings</label><div className="flex gap-2 sm:col-span-2"><button disabled={saving} className={buttonClass}>{saving ? 'Saving…' : 'Save service'}</button><button type="button" onClick={() => setServiceForm(null)} className="min-h-10 rounded-xl border border-stone-border px-4 text-sm">Close</button></div></form>}
        {loading ? <div className="py-10"><LoadingSpinner label="Loading services..." /></div> : services.length === 0 ? <div className="mt-5"><Empty title="No services in this view">Add a service or change the status filter.</Empty></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-sand text-xs uppercase tracking-wide text-ink-muted"><tr><th className="rounded-l-lg px-3 py-3">Service</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Duration</th><th className="px-3 py-3">Status</th><th className="rounded-r-lg px-3 py-3">Manage</th></tr></thead><tbody className="divide-y divide-stone-border">{services.map((service) => <tr key={service._id}><td className="max-w-sm px-3 py-3"><span className="font-medium">{service.name}</span><span className="mt-1 block truncate text-xs text-ink-muted">{service.description}</span></td><td className="px-3 py-3">{formatCurrencyINR(service.price)}</td><td className="px-3 py-3">30 min</td><td className="px-3 py-3"><StatusBadge status={service.isActive ? 'active' : 'inactive'} /></td><td className="px-3 py-3"><div className="flex gap-2"><button type="button" onClick={() => setServiceForm({ ...service, id: service._id })} className="min-h-9 rounded-lg border border-stone-border px-3 text-xs font-medium hover:bg-sand">Edit</button><button type="button" disabled={saving} onClick={() => mutate(() => saveAdminService({ isActive: !service.isActive }, service._id), service.isActive ? 'Service deactivated.' : 'Service activated.')} className="min-h-9 rounded-lg border border-stone-border px-3 text-xs font-medium hover:bg-sand">{service.isActive ? 'Deactivate' : 'Activate'}</button></div></td></tr>)}</tbody></table></div>}
      </section>}

      {tab === 'slots' && <section className="mt-6 space-y-5"><div className="rounded-2xl border border-stone-border bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><Settings2 size={19} className="text-brand" /><h2 className="text-xl font-semibold">Generate availability</h2></div><p className="mt-1 text-sm text-ink-muted">Create future 30 minute slots inside a salon date and time range.</p><form onSubmit={submitSlots} className="mt-4 grid gap-3 sm:grid-cols-4"><label className="text-xs font-medium">Date (IST)<input type="date" required min={todayIST()} value={slotForm.date} onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })} className={`${inputClass} mt-1`} /></label><label className="text-xs font-medium">Starts at<input type="time" required step="1800" value={slotForm.startTime} onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })} className={`${inputClass} mt-1`} /></label><label className="text-xs font-medium">Ends at<input type="time" required step="1800" value={slotForm.endTime} onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })} className={`${inputClass} mt-1`} /></label><button disabled={saving} className={`${buttonClass} self-end`}>{saving ? 'Creating…' : 'Generate slots'}</button></form></div>
        <div className="rounded-2xl border border-stone-border bg-white p-5 sm:p-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">Daily availability</h2><p className="mt-1 text-sm text-ink-muted">Booked slots stay protected from deactivation.</p></div><label className="text-xs font-medium text-ink-muted">Date (IST)<input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} mt-1`} /></label></div>
          {loading ? <div className="py-10"><LoadingSpinner label="Loading availability..." /></div> : slots.length === 0 ? <div className="mt-5"><Empty title="No slots for this date">Generate availability above to open booking times.</Empty></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-sand text-xs uppercase tracking-wide text-ink-muted"><tr><th className="rounded-l-lg px-3 py-3">Time</th><th className="px-3 py-3">Appointment</th><th className="px-3 py-3">Availability</th><th className="rounded-r-lg px-3 py-3">Action</th></tr></thead><tbody className="divide-y divide-stone-border">{slots.map((slot) => <tr key={slot.id}><td className="px-3 py-3 font-medium">{formatTimeIST(slot.startAt)} IST</td><td className="px-3 py-3">{slot.appointmentServiceName || '—'}</td><td className="px-3 py-3"><StatusBadge status={slot.availabilityStatus === 'available' ? 'completed' : slot.availabilityStatus} /></td><td className="px-3 py-3">{['available', 'disabled'].includes(slot.availabilityStatus) ? <button type="button" disabled={saving} onClick={() => mutate(() => setAdminSlotActive(slot.id, !slot.isActive), slot.isActive ? 'Slot disabled.' : 'Slot enabled.')} className="min-h-9 rounded-lg border border-stone-border px-3 text-xs font-medium hover:bg-sand">{slot.isActive ? 'Disable' : 'Enable'}</button> : <span className="text-xs text-ink-muted">Unavailable</span>}</td></tr>)}</tbody></table></div>}
        </div></section>}
    </>}
  </div>
}

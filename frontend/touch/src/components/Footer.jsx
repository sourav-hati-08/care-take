import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone, Sparkles } from 'lucide-react'
import { SALON_INFO } from '../data/salonInfo'
import { useAuth } from '../context/useAuth'

export default function Footer() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const currentYear = new Date().getFullYear()

  const handleLogout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await logout()
      navigate('/')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <footer className="border-t border-stone-border bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
                <Sparkles size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-serif text-xl font-semibold text-ink">
                {SALON_INFO.brandName}
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
              Thoughtful, single-salon care built around calm 30-minute appointments,
              clear pricing in INR, and effortless scheduling.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/" className="transition-colors hover:text-brand">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-brand">
                  All Services
                </Link>
              </li>
              <li>
                <Link to="/book" className="transition-colors hover:text-brand">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/my-appointments" className="transition-colors hover:text-brand">
                  My Appointments
                </Link>
              </li>
              <li>
                <Link to="/advisor" className="transition-colors hover:text-brand">
                  AI Beauty Advisor
                </Link>
              </li>
              {user ? (
                <li className="pt-1 text-ink">
                  <span className="mr-2 font-medium">{user.name}</span>
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="text-brand underline underline-offset-2 transition-colors hover:text-brand-dark disabled:opacity-60"
                  >
                    {loggingOut ? 'Logging out...' : 'Log out'}
                  </button>
                </li>
              ) : (
                <li className="flex items-center gap-3 pt-1">
                  <Link to="/login" className="font-medium text-brand hover:text-brand-dark">
                    Log in
                  </Link>
                  <span className="text-stone-border">|</span>
                  <Link to="/register" className="font-medium text-brand hover:text-brand-dark">
                    Register
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">
              Salon Info
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li className="flex items-start gap-2.5">
                <Clock
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-brand"
                />
                <span>Daily: 10:00 AM – 6:00 PM IST</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-brand"
                />
                <span>{SALON_INFO.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-brand"
                />
                <span>{SALON_INFO.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-brand"
                />
                <span>{SALON_INFO.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-stone-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {currentYear} {SALON_INFO.brandName}. All rights reserved.</p>
          <p>All appointment times shown in {SALON_INFO.timezoneLabel}.</p>
        </div>
      </div>
    </footer>
  )
}

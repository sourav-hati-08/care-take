import { Link, Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import LoadingSpinner from './LoadingSpinner'

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-72 items-center justify-center px-4 py-16">
      <LoadingSpinner label="Checking your session..." size={20} className="text-ink-muted" />
    </div>
  )
}

function RoleRestrictedScreen() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-status-booked-bg text-status-booked-text">
        <ShieldAlert size={24} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold text-ink sm:text-3xl">
        This page isn&apos;t available for your account
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        Customer booking pages require a customer account. You can still browse
        the public service menu.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          Back to Home
        </Link>
        <Link
          to="/services"
          className="inline-flex min-h-10 items-center rounded-xl border border-stone-border bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand"
        >
          View Services
        </Link>
      </div>
    </div>
  )
}

// UX route guard for customer-only pages (/book, /my-appointments).
// The Express backend enforces real authorization on every API call.
export function CustomerRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthLoadingScreen />
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  if (user.role !== 'customer') return <RoleRestrictedScreen />

  return children
}

// UX route guard ready for future admin pages.
export function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthLoadingScreen />
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  if (user.role !== 'admin') return <Navigate to="/" replace />

  return children
}

// Sends already signed-in users away from Login / Register pages.
export function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthLoadingScreen />
  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    const returnTo = location.state?.from || '/'
    return <Navigate to={returnTo === '/admin' ? '/' : returnTo} replace />
  }

  return children
}

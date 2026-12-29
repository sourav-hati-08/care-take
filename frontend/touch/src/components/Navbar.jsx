import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Calendar, LogOut, Menu, Sparkles, User, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/advisor', label: 'AI Advisor' },
  { to: '/my-appointments', label: 'My Appointments' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const visibleLinks = user?.role === 'admin'
    ? [{ to: '/admin', label: 'Admin dashboard' }]
    : NAV_LINKS
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await logout()
      closeMenu()
      navigate('/')
    } finally {
      setLoggingOut(false)
    }
  }

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
      isActive
        ? 'bg-brand-soft text-brand'
        : 'text-ink-muted hover:bg-sand hover:text-ink'
    }`

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-stone-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="inline-flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
            <Sparkles size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-ink">
            Touch Care
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {visibleLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={navLinkClass}
              end={link.to === '/'}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-cream px-3 py-2 text-sm font-medium text-ink">
                <User size={15} strokeWidth={1.75} aria-hidden="true" className="text-brand" />
                {user.name}
              </span>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-stone-border bg-white px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={15} strokeWidth={1.75} aria-hidden="true" />
                {loggingOut ? 'Logging out...' : 'Log out'}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-10 items-center rounded-xl border border-stone-border bg-white px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-10 items-center rounded-xl bg-sand px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-stone-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                Register
              </Link>
            </>
          )}
          {user?.role !== 'admin' && <Link
            to="/book"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
            Book Now
          </Link>}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-border bg-white text-ink transition-colors duration-150 hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 lg:hidden"
        >
          {menuOpen ? (
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-b border-stone-border bg-white px-4 pb-5 pt-3 shadow-sm lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={closeMenu}
                className={navLinkClass}
              >
                {link.label}
              </NavLink>
            ))}

            {user ? (
              <div className="mt-2 space-y-2 border-t border-stone-border pt-3">
                <p className="flex items-center gap-2 px-3 text-sm font-medium text-ink">
                  <User size={15} strokeWidth={1.75} aria-hidden="true" className="text-brand" />
                  {user.name}
                </p>
                <div className={`grid ${user.role === 'admin' ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LogOut size={15} strokeWidth={1.75} aria-hidden="true" />
                    {loggingOut ? 'Logging out...' : 'Log out'}
                  </button>
                  {user.role !== 'admin' && <Link
                    to="/book"
                    onClick={closeMenu}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
                  >
                    <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
                    Book Now
                  </Link>}
                </div>
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-stone-border pt-3">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sand px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-stone-border"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}

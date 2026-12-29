import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Sparkles, UserPlus } from 'lucide-react'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/useAuth'
import { parseApiError } from '../api/errors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\+?\d[\d\s-]{8,14}$/

export default function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { register } = useAuth()
  const returnTo = location.state?.from || '/'

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setServerError('')
  }

  const validate = () => {
    const nextErrors = {}

    if (formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).'
    }

    const trimmedEmail = formData.email.trim()
    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    const trimmedPhone = formData.phone.trim()
    const digitsOnly = trimmedPhone.replace(/\D/g, '')
    if (!trimmedPhone) {
      nextErrors.phone = 'Please enter your phone number.'
    } else if (!PHONE_PATTERN.test(trimmedPhone) || digitsOnly.length < 10) {
      nextErrors.phone = 'Please enter a valid phone number (at least 10 digits).'
    }

    if (!formData.password) {
      nextErrors.password = 'Please create a password.'
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.'
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSubmitting(true)
    setServerError('')

    try {
      // Backend strictly accepts name, email, phone, and password (never confirmPassword or role).
      await register({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      })
      navigate(returnTo, { replace: true })
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to register. Please try again.')
      setServerError(parsed.message)
      if (Object.keys(parsed.fieldErrors).length > 0) {
        const mapped = { ...parsed.fieldErrors }
        if (mapped.name && !mapped.fullName) {
          mapped.fullName = mapped.name
        }
        setErrors(mapped)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-stone-border bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Sparkles size={20} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
            Create Your Account
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Register as a Touch Care customer to book and manage appointments.
          </p>
        </div>

        {serverError && (
          <Alert variant="error" className="mb-5">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="register-fullName"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Full name
            </label>
            <input
              id="register-fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g., Priya Sharma"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName ? 'register-fullName-error' : undefined
              }
              className="w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            {errors.fullName && (
              <p
                id="register-fullName-error"
                className="mt-1.5 text-xs text-status-danger-text"
              >
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? 'register-email-error' : undefined
              }
              className="w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            {errors.email && (
              <p
                id="register-email-error"
                className="mt-1.5 text-xs text-status-danger-text"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-phone"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Phone number
            </label>
            <input
              id="register-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g., +91 98765 43210"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? 'register-phone-error' : undefined
              }
              className="w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            {errors.phone && (
              <p
                id="register-phone-error"
                className="mt-1.5 text-xs text-status-danger-text"
              >
                {errors.phone}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 8 chars"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? 'register-password-error' : undefined
                  }
                  className="w-full rounded-xl border border-stone-border bg-white py-2.5 pl-4 pr-10 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                  {showPassword ? (
                    <EyeOff size={17} strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Eye size={17} strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  id="register-password-error"
                  className="mt-1.5 text-xs text-status-danger-text"
                >
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-confirmPassword"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="register-confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword
                      ? 'register-confirmPassword-error'
                      : undefined
                  }
                  className="w-full rounded-xl border border-stone-border bg-white py-2.5 pl-4 pr-10 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Eye size={17} strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p
                  id="register-confirmPassword-error"
                  className="mt-1.5 text-xs text-status-danger-text"
                >
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <LoadingSpinner label="Creating account..." size={16} />
            ) : (
              <>
                <UserPlus size={17} strokeWidth={1.75} aria-hidden="true" />
                Register
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from: returnTo }}
            className="font-medium text-brand hover:text-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, IndianRupee, Sparkles } from 'lucide-react'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import ServiceCard from '../components/ServiceCard'
import { useAuth } from '../context/useAuth'
import { requestServiceRecommendations } from '../api/advisor'
import { parseApiError } from '../api/errors'
import { formatCurrencyINR } from '../utils/format'

const MAX_REQUIREMENTS_LENGTH = 500

const EXAMPLES = [
  {
    label: 'Event skin refresh',
    requirements: 'I have a family event this weekend and want gentle skincare for fresh, hydrated skin.',
    budget: 1000,
  },
  {
    label: 'Hair and relaxation',
    requirements: 'I would like a fresh haircut and a relaxing salon service after a busy week.',
    budget: 1200,
  },
  {
    label: 'Hand and foot care',
    requirements: 'I want neat hands and feet before an upcoming trip.',
    budget: 1100,
  },
  {
    label: 'A quick visit',
    requirements: 'Suggest one simple grooming service for a short visit.',
    budget: 500,
  },
]

const inputClass = 'w-full rounded-xl border border-stone-border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'

export default function AdvisorPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [requirements, setRequirements] = useState('')
  const [budget, setBudget] = useState('')
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [isMatching, setIsMatching] = useState(false)
  const [result, setResult] = useState(null)

  function applyExample(example) {
    setRequirements(example.requirements)
    setBudget(String(example.budget))
    setErrors({})
    setRequestError('')
    setResult(null)
  }

  function validate() {
    const nextErrors = {}
    const trimmedRequirements = requirements.trim()
    const numericBudget = Number(budget)

    if (!trimmedRequirements) {
      nextErrors.requirements = 'Please describe what you are looking for.'
    } else if (trimmedRequirements.length > MAX_REQUIREMENTS_LENGTH) {
      nextErrors.requirements = `Please keep your requirements under ${MAX_REQUIREMENTS_LENGTH} characters.`
    }

    if (!budget.trim()) {
      nextErrors.budget = 'Please enter your total budget in INR.'
    } else if (!Number.isInteger(numericBudget) || numericBudget <= 0) {
      nextErrors.budget = 'Budget must be a whole number greater than ₹0.'
    }

    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isMatching || authLoading) return

    if (!user) {
      navigate('/login', { state: { from: '/advisor' } })
      return
    }

    if (user.role !== 'customer') {
      setRequestError('AI recommendations are available to customer accounts. Please sign in with a customer account.')
      return
    }

    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setRequestError('')
    setResult(null)
    setIsMatching(true)

    try {
      const response = await requestServiceRecommendations({
        requirements: requirements.trim(),
        budget: Number(budget),
      })
      setResult(response)
    } catch (error) {
      const parsed = parseApiError(error, 'Unable to get recommendations right now.')
      if (parsed.status === 401) {
        navigate('/login', { state: { from: '/advisor' } })
      } else {
        setRequestError(parsed.message)
      }
    } finally {
      setIsMatching(false)
    }
  }

  const serviceCards = (result?.recommendations || []).map((service) => ({
    ...service,
    id: service.serviceId,
    image: service.imageUrl || null,
    imageAlt: service.name,
  }))

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 space-y-3 border-b border-stone-border pb-6">
        <h1 className="flex items-center gap-2.5 text-2xl font-semibold text-ink sm:text-3xl">
          <Sparkles size={24} strokeWidth={1.75} className="text-brand" aria-hidden="true" />
          AI Beauty Advisor
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Share what you are looking for and your total budget. The advisor matches
          your needs to active salon services and never books an appointment for you.
        </p>
      </header>

      {requestError && <Alert variant="error" className="mb-6">{requestError}</Alert>}

      {!user && !authLoading && (
        <Alert variant="info" title="Sign in to get recommendations" className="mb-6">
          Your request is sent only after you sign in. You will return to this advisor page after login.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="rounded-2xl border border-stone-border bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
          <h2 className="text-xl font-semibold text-ink">Tell us what you need</h2>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="advisor-requirements" className="text-sm font-medium text-ink">
                  Requirements and occasion
                </label>
                <span className="text-xs tabular-nums text-ink-muted">
                  {requirements.length}/{MAX_REQUIREMENTS_LENGTH}
                </span>
              </div>
              <textarea
                id="advisor-requirements"
                rows={5}
                maxLength={MAX_REQUIREMENTS_LENGTH}
                value={requirements}
                onChange={(event) => {
                  setRequirements(event.target.value)
                  setErrors((previous) => ({ ...previous, requirements: '' }))
                  setResult(null)
                }}
                placeholder="Describe the salon services or look you have in mind."
                aria-invalid={Boolean(errors.requirements)}
                aria-describedby={errors.requirements ? 'advisor-requirements-error' : undefined}
                className={`${inputClass} resize-y leading-relaxed`}
              />
              {errors.requirements && (
                <p id="advisor-requirements-error" className="mt-1.5 text-xs text-status-danger-text">
                  {errors.requirements}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="advisor-budget" className="mb-1.5 block text-sm font-medium text-ink">
                Total budget (INR)
              </label>
              <div className="relative">
                <IndianRupee size={16} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  id="advisor-budget"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={budget}
                  onChange={(event) => {
                    setBudget(event.target.value)
                    setErrors((previous) => ({ ...previous, budget: '' }))
                    setResult(null)
                  }}
                  placeholder="e.g. 1200"
                  aria-invalid={Boolean(errors.budget)}
                  aria-describedby={errors.budget ? 'advisor-budget-error' : undefined}
                  className={`${inputClass} pl-9 tabular-nums`}
                />
              </div>
              {errors.budget && (
                <p id="advisor-budget-error" className="mt-1.5 text-xs text-status-danger-text">
                  {errors.budget}
                </p>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-muted">
                Example requirements
              </p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    disabled={isMatching}
                    onClick={() => applyExample(example)}
                    className="min-h-9 rounded-full border border-stone-border bg-cream px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-60"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isMatching || authLoading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isMatching ? (
                <LoadingSpinner label="Finding the best services for you..." size={16} />
              ) : authLoading ? (
                <LoadingSpinner label="Checking your sign-in..." size={16} />
              ) : (
                <>
                  <Sparkles size={17} strokeWidth={1.75} aria-hidden="true" />
                  Find My Perfect Service
                </>
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7" aria-live="polite">
          {isMatching ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-stone-border bg-white p-8 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Sparkles size={22} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <LoadingSpinner label="Finding the best services for you..." size={20} />
              <p className="mt-2 text-sm text-ink-muted">Checking your requirements against the active salon menu.</p>
            </div>
          ) : !result ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-border bg-white p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Sparkles size={22} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-ink">Your recommendations will appear here</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                Enter your requirements and budget, or choose an example to get started.
              </p>
            </div>
          ) : serviceCards.length === 0 ? (
            <div className="rounded-2xl border border-stone-border bg-white p-8 text-center">
              <h2 className="text-xl font-semibold text-ink">No suitable services found</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{result.summary}</p>
              <p className="mt-3 text-sm text-ink-muted">
                Budget: {formatCurrencyINR(result.budget)}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand/20 bg-brand-soft/65 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand">Your recommendations</p>
                  <p className="text-sm leading-relaxed text-ink">{result.summary}</p>
                </div>
                <div className="flex shrink-0 flex-col border-t border-brand/15 pt-3 sm:items-end sm:border-t-0 sm:pt-0">
                  <span className="text-xs text-ink-muted">Combined recommended price</span>
                  <span className="text-2xl font-semibold tabular-nums text-ink">{formatCurrencyINR(result.totalPrice)}</span>
                  <span className="text-xs tabular-nums text-ink-muted">of {formatCurrencyINR(result.budget)} budget</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {serviceCards.map((service) => {
                  const recommendation = result.recommendations.find(
                    (item) => item.serviceId === service.id,
                  )
                  return (
                    <div key={service.id} className="space-y-3">
                      <ServiceCard
                        service={service}
                        buttonLabel="Book Service"
                        onBook={(selectedService) => navigate(`/book?serviceId=${selectedService.id}`)}
                      />
                      <div className="rounded-xl border border-stone-border bg-white px-4 py-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Why this service</p>
                        <p className="mt-1 text-sm leading-relaxed text-ink">{recommendation?.reason}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <p className="rounded-xl border border-stone-border bg-white px-4 py-3 text-sm leading-relaxed text-ink-muted">
                Each recommended service is booked separately. Choose Book Service for the service you want; no appointment is created until you confirm it on the booking page.
                <ArrowRight size={14} className="ml-1 inline" aria-hidden="true" />
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  IndianRupee,
  Sparkles,
} from 'lucide-react'
import Alert from '../components/Alert'
import ImageWithFallback from '../components/ImageWithFallback'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  ADVISOR_EXAMPLE_PROMPTS,
  getSimulatedRecommendations,
} from '../data/mockBookingData'
import { formatCurrencyINR, formatDuration } from '../utils/format'

const MIN_PROMPT_LENGTH = 10
const MAX_PROMPT_LENGTH = 500

export default function AdvisorPage() {
  const [prompt, setPrompt] = useState('')
  const [budget, setBudget] = useState('')
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)

  const applySuggestion = (suggestion) => {
    setPrompt(suggestion.prompt)
    setBudget(String(suggestion.budget))
    setErrors({})
    setResult(null)
  }

  const validate = () => {
    const nextErrors = {}
    const trimmedPrompt = prompt.trim()

    if (trimmedPrompt.length < MIN_PROMPT_LENGTH) {
      nextErrors.prompt = `Please describe your needs in at least ${MIN_PROMPT_LENGTH} characters.`
    } else if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
      nextErrors.prompt = `Please keep your description under ${MAX_PROMPT_LENGTH} characters.`
    }

    const numericBudget = Number(budget)
    if (!budget.trim()) {
      nextErrors.budget = 'Please enter your total budget in INR.'
    } else if (!Number.isInteger(numericBudget) || numericBudget < 1) {
      nextErrors.budget = 'Budget must be a whole number greater than 0.'
    }

    return nextErrors
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setIsLoading(true)
    setResult(null)

    // Simulated local recommendation preview — live OpenAI runs strictly on the Express backend.
    setTimeout(() => {
      const previewResult = getSimulatedRecommendations({
        prompt: prompt.trim(),
        budget: Number(budget),
      })
      setResult(previewResult)
      setIsLoading(false)
    }, 700)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 space-y-3 border-b border-stone-border pb-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3.5 py-1 text-xs font-medium text-brand">
          <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
          Simulated Preview Data
        </span>
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
          AI Beauty Advisor
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Describe your occasion, preferences, and total budget in plain
          language. Touch Care suggests up to three matching services from our
          catalogue while keeping the combined price within your budget—and
          never books automatically.
        </p>
      </header>

      <Alert variant="info" title="Preview mode (no live AI yet)" className="mb-8">
        Recommendations below are generated locally using keyword matching over
        our six sample services. Official OpenAI backend integration connects in
        Phase 6.
      </Alert>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form column */}
        <section className="rounded-2xl border border-stone-border bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
          <h2 className="text-xl font-semibold text-ink">
            Tell Us What You Need
          </h2>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="advisor-prompt"
                  className="text-sm font-medium text-ink"
                >
                  Requirements &amp; occasion
                </label>
                <span className="text-xs tabular-nums text-ink-muted">
                  {prompt.length}/{MAX_PROMPT_LENGTH}
                </span>
              </div>
              <textarea
                id="advisor-prompt"
                rows={4}
                value={prompt}
                onChange={(event) => {
                  setPrompt(event.target.value)
                  setErrors((prev) => ({ ...prev, prompt: '' }))
                }}
                placeholder="e.g., I have a family wedding on Saturday and want gentle skin care plus neat styling."
                aria-invalid={Boolean(errors.prompt)}
                className="w-full resize-none rounded-xl border border-stone-border bg-white px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
              />
              {errors.prompt && (
                <p className="mt-1.5 text-xs text-status-danger-text">
                  {errors.prompt}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="advisor-budget"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Total budget (INR)
              </label>
              <div className="relative">
                <IndianRupee
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                />
                <input
                  id="advisor-budget"
                  type="number"
                  min={1}
                  step={50}
                  inputMode="numeric"
                  value={budget}
                  onChange={(event) => {
                    setBudget(event.target.value)
                    setErrors((prev) => ({ ...prev, budget: '' }))
                  }}
                  placeholder="e.g., 2000"
                  aria-invalid={Boolean(errors.budget)}
                  className="w-full rounded-xl border border-stone-border bg-white py-2.5 pl-9 pr-4 text-sm tabular-nums text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>
              {errors.budget && (
                <p className="mt-1.5 text-xs text-status-danger-text">
                  {errors.budget}
                </p>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-muted">
                Try an example
              </p>
              <div className="flex flex-wrap gap-2">
                {ADVISOR_EXAMPLE_PROMPTS.map((suggestion) => (
                  <button
                    key={suggestion.label}
                    type="button"
                    onClick={() => applySuggestion(suggestion)}
                    className="rounded-full border border-stone-border bg-cream px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                  >
                    {suggestion.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <LoadingSpinner label="Finding matching services..." size={16} />
              ) : (
                <>
                  <Sparkles size={17} strokeWidth={1.75} aria-hidden="true" />
                  Find My Perfect Service
                </>
              )}
            </button>
          </form>
        </section>

        {/* Results column */}
        <section className="lg:col-span-7">
          {isLoading ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-stone-border bg-white p-8 text-center">
              <LoadingSpinner label="Matching sample services to your budget..." size={22} />
            </div>
          ) : !result ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-border bg-white p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Sparkles size={22} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-ink">
                Your recommendations will appear here
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                Enter your needs and budget—or click one of the example
                suggestions—to preview up to three in-budget salon services.
              </p>
            </div>
          ) : result.recommendations.length === 0 ? (
            <div className="rounded-2xl border border-stone-border bg-white p-8 text-center">
              <h2 className="text-xl font-semibold text-ink">
                No services fit within {formatCurrencyINR(result.budgetUsed)}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">{result.summary}</p>
              <Link
                to="/services"
                className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
              >
                Browse All Services
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary & total budget strip */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand/20 bg-brand-soft/65 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                    Simulated Preview Result
                  </p>
                  <p className="text-sm leading-relaxed text-ink">
                    {result.summary}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col border-t border-brand/15 pt-3 sm:items-end sm:border-t-0 sm:pt-0">
                  <span className="text-xs text-ink-muted">
                    Total Recommended Price
                  </span>
                  <span className="text-2xl font-semibold tabular-nums text-ink">
                    {formatCurrencyINR(result.totalPrice)}
                  </span>
                  <span className="text-xs tabular-nums text-ink-muted">
                    of {formatCurrencyINR(result.budgetUsed)} budget
                  </span>
                </div>
              </div>

              {/* Recommendation cards */}
              <div className="space-y-4">
                {result.recommendations.map((item) => (
                  <article
                    key={item.id}
                    className="grid grid-cols-1 overflow-hidden rounded-2xl border border-stone-border bg-white shadow-xs sm:grid-cols-12"
                  >
                    <div className="aspect-[4/3] bg-sand sm:col-span-4 sm:aspect-auto">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.imageAlt}
                        fallbackLabel={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between gap-4 p-5 sm:col-span-8">
                      <div className="space-y-2">
                        <span className="inline-flex rounded-full border border-stone-border bg-cream px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                          {item.category}
                        </span>
                        <h3 className="text-lg font-semibold text-ink">
                          {item.name}
                        </h3>
                        <p className="text-sm leading-relaxed text-ink-muted">
                          {item.reason}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-border pt-4">
                        <div className="flex items-center gap-4">
                          <span className="text-lg font-semibold tabular-nums text-ink">
                            {formatCurrencyINR(item.price)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                            <Clock
                              size={14}
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {formatDuration(item.durationMinutes)}
                          </span>
                        </div>

                        <Link
                          to={`/book?serviceId=${item.id}`}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                        >
                          Book This Service
                          <ArrowRight
                            size={15}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

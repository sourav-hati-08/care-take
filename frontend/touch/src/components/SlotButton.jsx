// Reusable 30-minute slot button matching STYLE.md (default, selected, disabled).
export default function SlotButton({ timeLabel, available, selected, onSelect }) {
  let stateClasses =
    'border-stone-border bg-white text-ink hover:border-brand hover:bg-brand-soft/40'

  if (!available) {
    stateClasses =
      'cursor-not-allowed border-stone-border bg-sand text-ink-muted line-through opacity-60'
  } else if (selected) {
    stateClasses = 'border-brand bg-brand text-white shadow-xs'
  }

  return (
    <button
      type="button"
      disabled={!available}
      aria-pressed={available ? selected : undefined}
      onClick={onSelect}
      className={`min-h-11 rounded-xl border px-3 py-2.5 text-center text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${stateClasses}`}
    >
      {timeLabel}
    </button>
  )
}

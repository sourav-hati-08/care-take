const STATUS_STYLES = {
  active: {
    label: 'Active',
    classes:
      'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  available: {
    label: 'Available',
    classes:
      'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  disabled: {
    label: 'Disabled',
    classes: 'border-stone-border bg-sand text-ink-muted',
  },
  past: {
    label: 'Past',
    classes: 'border-stone-border bg-sand text-ink-muted',
  },
  booked: {
    label: 'Booked',
    classes:
      'border-status-booked-border bg-status-booked-bg text-status-booked-text',
  },
  completed: {
    label: 'Completed',
    classes:
      'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  cancelled: {
    label: 'Cancelled',
    classes:
      'border-status-danger-border bg-status-danger-bg text-status-danger-text',
  },
}

export default function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || {
    label: status,
    classes: 'border-stone-border bg-sand text-ink-muted',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium leading-none ${config.classes}`}
    >
      {config.label}
    </span>
  )
}

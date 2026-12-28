import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

const VARIANT_STYLES = {
  error: {
    container:
      'border-status-danger-border bg-status-danger-bg text-status-danger-text',
    icon: AlertCircle,
    role: 'alert',
  },
  success: {
    container:
      'border-status-success-border bg-status-success-bg text-status-success-text',
    icon: CheckCircle2,
    role: 'status',
  },
  info: {
    container: 'border-brand/20 bg-brand-soft text-ink',
    icon: Info,
    role: 'status',
  },
}

// Reusable inline banner for errors, success confirmations, and preview notices.
export default function Alert({ variant = 'info', title, children, className = '' }) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.info
  const Icon = style.icon

  return (
    <div
      role={style.role}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed ${style.container} ${className}`}
    >
      <Icon
        size={18}
        strokeWidth={1.75}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-medium">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  )
}

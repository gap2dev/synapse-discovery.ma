import { useEffect } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  Sparkles,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn, initials } from '@/lib/utils'
import { useApp } from '@/state/AppState'

/* ── Buttons ───────────────────────────────────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg'

const buttonBase =
  'relative inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-45 select-none whitespace-nowrap'

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-cyan-400 to-cyan-500 text-ink-950 shadow-[0_8px_24px_-10px_rgba(34,211,238,0.85)] hover:from-cyan-300 hover:to-cyan-400 active:translate-y-px',
  secondary:
    'bg-ink-700/70 text-mist-100 border border-ink-500/70 hover:bg-ink-600/80 hover:border-ink-400/70',
  ghost: 'text-mist-300 hover:text-mist-100 hover:bg-ink-700/60',
  danger: 'bg-rose-500/15 text-rose-200 border border-rose-400/30 hover:bg-rose-500/25',
  outline: 'border border-ink-500/80 text-mist-200 hover:border-cyan-400/50 hover:text-cyan-200 bg-transparent',
}

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[12.5px]',
  md: 'h-9.5 px-3.5 text-[13px]',
  lg: 'h-11 px-5 text-sm',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  iconRight?: LucideIcon
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={cn(buttonBase, buttonVariants[variant], buttonSizes[size], className)} {...props}>
      {Icon ? <Icon className={cn(size === 'sm' ? 'size-3.5' : 'size-4')} strokeWidth={1.8} /> : null}
      {children}
      {IconRight ? <IconRight className={cn(size === 'sm' ? 'size-3.5' : 'size-4')} strokeWidth={1.8} /> : null}
    </button>
  )
}

export function IconButton({
  icon: Icon,
  label,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-lg text-mist-400 transition-colors hover:bg-ink-700/70 hover:text-mist-100',
        className,
      )}
      {...props}
    >
      <Icon className="size-4" strokeWidth={1.8} />
    </button>
  )
}

/* ── Surfaces ──────────────────────────────────────────────────────── */

export function Card({
  children,
  className,
  interactive,
  ...rest
}: { children: ReactNode; className?: string; interactive?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'surface rounded-[var(--radius-panel)]',
        interactive && 'transition-colors hover:border-cyan-400/25',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  description,
  action,
  icon: Icon,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  icon?: LucideIcon
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex items-start gap-3">
        {Icon ? (
          <span className="mt-0.5 grid size-8 place-items-center rounded-lg border border-ink-500/60 bg-ink-700/40 text-cyan-300">
            <Icon className="size-4" strokeWidth={1.8} />
          </span>
        ) : null}
        <div>
          <h3 className="text-[14.5px] font-semibold leading-tight">{title}</h3>
          {description ? <p className="mt-1 text-[12.5px] leading-relaxed text-mist-400">{description}</p> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-cyan-300/90">
            {eyebrow}
          </div>
        ) : null}
        <h2 className="text-[22px] font-semibold leading-tight sm:text-[24px]">{title}</h2>
        {description ? <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-mist-400">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

/* ── Badges ────────────────────────────────────────────────────────── */

export type Tone = 'neutral' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate'

const tones: Record<Tone, string> = {
  neutral: 'border-ink-500/70 bg-ink-700/60 text-mist-300',
  cyan: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200',
  blue: 'border-blue-400/25 bg-blue-400/10 text-blue-200',
  violet: 'border-violet-400/25 bg-violet-400/10 text-violet-200',
  emerald: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200',
  amber: 'border-amber-400/25 bg-amber-400/10 text-amber-200',
  rose: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
  slate: 'border-mist-500/25 bg-mist-500/10 text-mist-300',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
  dot,
  icon: Icon,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
  dot?: boolean
  icon?: LucideIcon
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5',
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" /> : null}
      {Icon ? <Icon className="size-3" strokeWidth={2} /> : null}
      {children}
    </span>
  )
}

export const healthTone: Record<string, Tone> = {
  'on-track': 'emerald',
  attention: 'amber',
  'at-risk': 'rose',
}

export const priorityTone: Record<string, Tone> = {
  low: 'slate',
  medium: 'blue',
  high: 'amber',
  critical: 'rose',
}

export const statusTone: Record<string, Tone> = {
  todo: 'slate',
  'in-progress': 'blue',
  blocked: 'rose',
  done: 'emerald',
  draft: 'slate',
  'in-review': 'amber',
  approved: 'emerald',
  superseded: 'neutral',
  open: 'amber',
  investigating: 'blue',
  mitigated: 'cyan',
  monitoring: 'blue',
  accepted: 'violet',
  closed: 'neutral',
  pending: 'amber',
  rejected: 'rose',
  deferred: 'slate',
  active: 'emerald',
  paused: 'slate',
  attention: 'amber',
  completed: 'emerald',
  failed: 'rose',
  'awaiting-approval': 'amber',
  running: 'blue',
  upcoming: 'slate',
  late: 'rose',
  planned: 'slate',
  committed: 'blue',
  invoiced: 'violet',
  paid: 'emerald',
  low_: 'emerald',
}

export function StatusBadge({
  status,
  group,
  label,
  className,
}: {
  status: string
  group: string
  label: string
  className?: string
}) {
  const tone = statusTone[status] ?? 'neutral'
  const bg: Record<Tone, string> = {
    ...tones,
    emerald: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5',
        bg[tone],
        className,
      )}
      data-status-group={group}
    >
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  )
}

export function DemoBadge({ label, tone = 'violet', icon: Icon = Sparkles }: { label: string; tone?: Tone; icon?: LucideIcon }) {
  return (
    <Badge tone={tone} icon={Icon} className="uppercase tracking-wide">
      {label}
    </Badge>
  )
}

/* ── Progress & avatars ───────────────────────────────────────────── */

export function Progress({
  value,
  className,
  tone = 'cyan',
  height = 'h-1.5',
}: {
  value: number
  className?: string
  tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet'
  height?: string
}) {
  const colors = {
    cyan: 'from-cyan-500 to-cyan-300',
    emerald: 'from-emerald-500 to-emerald-300',
    amber: 'from-amber-500 to-amber-300',
    rose: 'from-rose-500 to-rose-300',
    violet: 'from-violet-500 to-violet-300',
  }
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-ink-600/70', height, className)}>
      <motion.div
        className={cn('h-full rounded-full bg-gradient-to-r', colors[tone])}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}

export function Avatar({
  name,
  tone = '#22D3EE',
  size = 'md',
  className,
  title,
}: {
  name: string
  tone?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
  title?: string
}) {
  const sizes = {
    xs: 'size-5 text-[9px]',
    sm: 'size-7 text-[10px]',
    md: 'size-9 text-[11px]',
    lg: 'size-11 text-[13px]',
  }
  return (
    <span
      title={title ?? name}
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-wide ring-1 ring-inset ring-white/10',
        sizes[size],
        className,
      )}
      style={{ backgroundColor: `${tone}22`, color: tone }}
    >
      {initials(name)}
    </span>
  )
}

export function AvatarStack({ people, max = 4 }: { people: { id: string; name: string; tone: string }[]; max?: number }) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((person) => (
        <Avatar key={person.id} name={person.name} tone={person.tone} size="sm" className="ring-2 ring-ink-800" />
      ))}
      {extra > 0 ? (
        <span className="grid size-7 place-items-center rounded-full bg-ink-600 text-[10px] font-medium text-mist-300 ring-2 ring-ink-800">
          +{extra}
        </span>
      ) : null}
    </div>
  )
}

/* ── Form controls ────────────────────────────────────────────────── */

const fieldBase =
  'w-full rounded-lg border border-ink-500/80 bg-ink-900/70 px-3 text-[13px] text-mist-100 placeholder:text-mist-500 transition-colors focus:border-cyan-400/60 focus:bg-ink-900 focus:outline-none'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldBase, 'h-9.5', className)} {...props} />
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldBase, 'min-h-24 py-2.5 leading-relaxed', className)} {...props} />
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(fieldBase, 'h-9.5 appearance-none pr-8', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-mist-500" />
    </div>
  )
}

export function Field({
  label,
  hint,
  required,
  children,
  className,
}: {
  label: ReactNode
  hint?: ReactNode
  required?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 flex items-center gap-1 text-[11.5px] font-medium uppercase tracking-wider text-mist-400">
        {label}
        {required ? <span className="text-rose-300">*</span> : null}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-mist-500">{hint}</span> : null}
    </label>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: ReactNode
  description?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-6 py-3">
      <div>
        <div className="text-[13px] font-medium text-mist-200">{label}</div>
        {description ? <div className="mt-0.5 text-[12px] text-mist-500">{description}</div> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-5.5 w-10 shrink-0 rounded-full border transition-colors',
          checked ? 'border-cyan-400/50 bg-cyan-400/30' : 'border-ink-500 bg-ink-700',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-4 rounded-full transition-all',
            checked ? 'left-5 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.8)]' : 'left-0.5 bg-mist-400',
          )}
        />
      </button>
    </div>
  )
}

/* ── Feedback ─────────────────────────────────────────────────────── */

export function InfoNote({
  children,
  tone = 'cyan',
  icon: Icon = Info,
  className,
  title,
}: {
  children: ReactNode
  tone?: 'cyan' | 'amber' | 'violet' | 'rose' | 'neutral'
  icon?: LucideIcon
  className?: string
  title?: ReactNode
}) {
  const styles = {
    cyan: 'border-cyan-400/20 bg-cyan-400/[0.06] text-cyan-100',
    amber: 'border-amber-400/25 bg-amber-400/[0.06] text-amber-100',
    violet: 'border-violet-400/25 bg-violet-400/[0.06] text-violet-100',
    rose: 'border-rose-400/25 bg-rose-400/[0.06] text-rose-100',
    neutral: 'border-ink-500/60 bg-ink-700/40 text-mist-300',
  }
  return (
    <div className={cn('flex gap-2.5 rounded-lg border p-3 text-[12px] leading-relaxed', styles[tone], className)}>
      <Icon className="mt-0.5 size-4 shrink-0 opacity-80" strokeWidth={1.8} />
      <div>
        {title ? <div className="mb-0.5 font-semibold">{title}</div> : null}
        <div className="text-current/85">{children}</div>
      </div>
    </div>
  )
}

export function EmptyState({
  icon: Icon = CheckCircle2,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <span className="mb-3 grid size-11 place-items-center rounded-xl border border-ink-500/60 bg-ink-700/50 text-mist-400">
        <Icon className="size-5" strokeWidth={1.6} />
      </span>
      <p className="text-[13.5px] font-medium text-mist-200">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-mist-500">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

/* ── Tabs ─────────────────────────────────────────────────────────── */

export interface TabItem {
  id: string
  label: ReactNode
  count?: number
}

export function Tabs({ items, value, onChange, className }: { items: TabItem[]; value: string; onChange: (id: string) => void; className?: string }) {
  return (
    <div className={cn('no-scrollbar flex gap-1 overflow-x-auto border-b border-ink-600/70', className)}>
      {items.map((item) => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-[12.5px] font-medium transition-colors',
              active ? 'text-cyan-200' : 'text-mist-400 hover:text-mist-200',
            )}
          >
            {item.label}
            {typeof item.count === 'number' ? (
              <span
                className={cn(
                  'rounded px-1 text-[10px] font-semibold leading-4',
                  active ? 'bg-cyan-400/15 text-cyan-200' : 'bg-ink-600/70 text-mist-400',
                )}
              >
                {item.count}
              </span>
            ) : null}
            {active ? (
              <motion.span
                layoutId="tab-underline"
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-300"
                transition={{ duration: 0.2 }}
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

/* ── Modal ────────────────────────────────────────────────────────── */

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            className={cn(
              'surface-raised relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl',
              widths[size],
            )}
            initial={{ opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink-600/70 px-5 py-4">
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold leading-snug">{title}</h3>
                {subtitle ? <p className="mt-1 text-[12px] leading-relaxed text-mist-400">{subtitle}</p> : null}
              </div>
              <IconButton icon={X} label="Close" onClick={onClose} className="-mr-1 -mt-1" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
            {footer ? <div className="flex items-center justify-end gap-2 border-t border-ink-600/70 px-5 py-3.5">{footer}</div> : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}

/* ── Toasts ───────────────────────────────────────────────────────── */

export function ToastViewport() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24 }}
            className={cn(
              'pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12.5px] shadow-2xl backdrop-blur-xl',
              toast.tone === 'success'
                ? 'border-emerald-400/30 bg-emerald-950/80 text-emerald-100'
                : toast.tone === 'warning'
                  ? 'border-amber-400/30 bg-amber-950/80 text-amber-100'
                  : 'border-ink-500/70 bg-ink-800/95 text-mist-200',
            )}
          >
            {toast.tone === 'success' ? (
              <Check className="mt-0.5 size-3.5 shrink-0" />
            ) : toast.tone === 'warning' ? (
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
            ) : (
              <Info className="mt-0.5 size-3.5 shrink-0" />
            )}
            <span className="flex-1 leading-relaxed">{toast.message}</span>
            <button className="opacity-60 hover:opacity-100" onClick={() => dismissToast(toast.id)} aria-label="Dismiss">
              <X className="size-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function KpiCard({
  label,
  value,
  meta,
  icon: Icon,
  tone = 'cyan',
  footer,
}: {
  label: ReactNode
  value: ReactNode
  meta?: ReactNode
  icon?: LucideIcon
  tone?: Tone
  footer?: ReactNode
}) {
  return (
    <Card className="relative overflow-hidden p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="text-[11px] font-medium uppercase tracking-[0.13em] text-mist-500">{label}</div>
        {Icon ? (
          <span className={cn('grid size-7 place-items-center rounded-md border', tones[tone])}>
            <Icon className="size-3.5" strokeWidth={1.8} />
          </span>
        ) : null}
      </div>
      <div className="mt-2 font-display text-[26px] font-semibold leading-none tracking-tight text-mist-100 tnum">{value}</div>
      {meta ? <div className="mt-2 text-[11.5px] text-mist-400">{meta}</div> : null}
      {footer ? <div className="mt-3 border-t border-ink-600/60 pt-2.5">{footer}</div> : null}
    </Card>
  )
}

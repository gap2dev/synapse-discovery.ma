import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PageTransition({ children, routeKey }: { children: ReactNode; routeKey: string }) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedNumber({
  value,
  duration = 900,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}) {
  const [display, setDisplay] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })

  useEffect(() => {
    if (!inView) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(value * eased)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration, inView])

  const formatted = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(display)

  return (
    <span ref={ref} className={cn('tnum', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045 } } }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-[12px] text-mist-400', className)}>
      <Loader2 className="size-4 animate-spin text-cyan-300" />
      {label}
    </span>
  )
}

/** Deterministic staged progress used for simulated AI / automation / report generation. */
export function useSimulatedTask() {
  const [running, setRunning] = useState(false)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const timers = useRef<number[]>([])

  const clear = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }

  useEffect(() => () => clear(), [])

  const start = (steps: string[], totalMs = 1500) => {
    clear()
    setRunning(true)
    setDone(false)
    setStep(1)
    const slice = totalMs / Math.max(1, steps.length)
    steps.forEach((_, index) => {
      const timer = window.setTimeout(() => {
        if (index + 1 >= steps.length) {
          setRunning(false)
          setDone(true)
        } else {
          setStep(index + 2)
        }
      }, slice * (index + 1))
      timers.current.push(timer)
    })
  }

  const reset = () => {
    clear()
    setRunning(false)
    setDone(false)
    setStep(0)
  }

  return { running, done, step, start, reset }
}

export function SimulatedProgress({ steps, step }: { steps: string[]; step: number }) {
  const completed = Math.round(((step - 1) / Math.max(1, steps.length)) * 100)
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[11px] text-mist-400">
        <span>{steps[Math.min(steps.length - 1, Math.max(0, step - 1))]}</span>
        <span className="tnum">{completed}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-ink-600/70">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-cyan-300"
          animate={{ width: `${Math.max(6, completed)}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>
      <div className="space-y-1.5">
        {steps.map((label, index) => (
          <div
            key={label}
            className={cn(
              'flex items-center gap-2 text-[11px] transition-colors',
              index < step - 1 ? 'text-emerald-300/90' : index === step - 1 ? 'text-cyan-200' : 'text-mist-600',
            )}
          >
            <span className={cn('size-1.5 rounded-full', index < step - 1 ? 'bg-emerald-400' : index === step - 1 ? 'bg-cyan-300 animate-pulse' : 'bg-ink-500')} />
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}

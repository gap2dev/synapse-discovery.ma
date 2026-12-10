import { createContext, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { en } from './en'
import { fr } from './fr'
import type { L, Lang } from '@/data/types'
import { useApp } from '@/state/AppState'

type Dict = { [key: string]: string | Dict }

function merge(base: Dict, overrides: Dict): Dict {
  const out: Dict = { ...base }
  for (const key of Object.keys(overrides)) {
    const value = overrides[key]
    const current = out[key]
    if (typeof value === 'object' && value !== null && typeof current === 'object' && current !== null) {
      out[key] = merge(current, value)
    } else if (value !== undefined) {
      out[key] = value
    }
  }
  return out
}

const dictionaries: Record<Lang, Dict> = {
  en: en as unknown as Dict,
  fr: merge(en as unknown as Dict, fr as unknown as Dict),
}

export interface Formatters {
  date: (iso: string) => string
  dateShort: (iso: string) => string
  dateTime: (iso: string) => string
  month: (iso: string) => string
  number: (value: number) => string
  money: (value: number) => string
  moneyCompact: (value: number) => string
  percent: (value: number) => string
  relative: (iso: string) => string
  daysUntil: (iso: string) => number
  isOverdue: (iso: string) => boolean
}

export interface I18n {
  lang: Lang
  t: (key: string, vars?: Record<string, string | number>) => string
  loc: (value: L) => string
  fmt: Formatters
}

function lookup(dict: Dict, key: string): string | undefined {
  const parts = key.split('.')
  let node: string | Dict | undefined = dict
  for (const part of parts) {
    if (typeof node !== 'object' || node === null) return undefined
    node = node[part]
  }
  return typeof node === 'string' ? node : undefined
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  )
}

export function createI18n(lang: Lang): I18n {
  const dict = dictionaries[lang]
  const fallback = dictionaries.en
  const locale = lang === 'fr' ? 'fr-MA' : 'en-GB'

  const t = (key: string, vars?: Record<string, string | number>) => {
    const value = lookup(dict, key) ?? lookup(fallback, key) ?? key
    return interpolate(value, vars)
  }

  const parse = (iso: string) => {
    if (!iso) return new Date()
    const normalized = iso.length <= 10 ? `${iso}T12:00:00` : iso
    const date = new Date(normalized)
    return Number.isNaN(date.getTime()) ? new Date() : date
  }

  const dayMs = 86_400_000

  const fmt: Formatters = {
    date: (iso) =>
      new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(parse(iso)),
    dateShort: (iso) => new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(parse(iso)),
    dateTime: (iso) =>
      new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(parse(iso)),
    month: (iso) => new Intl.DateTimeFormat(locale, { month: 'short', year: '2-digit' }).format(parse(iso)),
    number: (value) => new Intl.NumberFormat(locale).format(value),
    money: (value) =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'MAD',
        maximumFractionDigits: 0,
      }).format(value),
    moneyCompact: (value) =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'MAD',
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(value),
    percent: (value) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)}%`,
    relative: (iso) => {
      const diff = Date.now() - parse(iso).getTime()
      const minutes = Math.round(diff / 60_000)
      if (minutes < 1) return t('time.justNow')
      if (minutes < 60) return t('time.minutesAgo', { n: minutes })
      const hours = Math.round(minutes / 60)
      if (hours < 24) return t('time.hoursAgo', { n: hours })
      const days = Math.round(hours / 24)
      return t('time.daysAgo', { n: days })
    },
    daysUntil: (iso) => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const target = parse(iso)
      target.setHours(0, 0, 0, 0)
      return Math.round((target.getTime() - today.getTime()) / dayMs)
    },
    isOverdue: (iso) => fmt.daysUntil(iso) < 0,
  }

  return {
    lang,
    t,
    loc: (value) => (value ? value[lang] ?? value.en : ''),
    fmt,
  }
}

const I18nContext = createContext<I18n>(createI18n('en'))

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo(() => createI18n(lang), [lang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  return useContext(I18nContext)
}

/** Convenience hook: reads UI language from application state and exposes translations + formatters. */
export function useT(): I18n {
  const { state } = useApp()
  const ctx = useContext(I18nContext)
  return useMemo(() => (ctx.lang === state.lang ? ctx : createI18n(state.lang)), [ctx, state.lang])
}

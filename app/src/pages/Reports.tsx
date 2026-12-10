import { useMemo, useState } from 'react'
import { Activity, Download, FileBarChart, Filter, Search, ShieldCheck } from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  InfoNote,
  Input,
  SectionHeader,
  Select,
  Tabs,
} from '@/components/ui'
import { ReportStudio } from '@/features/ReportStudio'
import { downloadJson, todayIso } from '@/lib/utils'
import type { Origin } from '@/data/types'

export function ReportsPage() {
  const { state, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [tab, setTab] = useState<'reports' | 'audit'>('reports')
  const [origin, setOrigin] = useState<'all' | Origin>('all')
  const [query, setQuery] = useState('')

  const audit = useMemo(() => {
    const organizationProjects = new Set(
      state.projects.filter((project) => project.organizationId === state.organizationId).map((project) => project.id),
    )
    return state.audit.filter((event) => {
      const matchesOrigin = origin === 'all' || event.origin === origin
      const matchesQuery = !query.trim() || `${event.targetLabel.en} ${event.targetLabel.fr} ${event.action}`.toLowerCase().includes(query.toLowerCase())
      const belongs = event.organizationId === state.organizationId || [...organizationProjects].some((id) => event.targetId === id)
      return matchesOrigin && matchesQuery && belongs
    })
  }, [state.audit, state.projects, state.organizationId, origin, query])

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><FileBarChart className="size-3.5" /> {t('nav.reports')}</>}
        title={t('reports.title')}
        description={t('reports.description')}
        actions={<Badge tone="amber" dot>{t('demo.illustrative')}</Badge>}
      />

      <Tabs
        items={[
          { id: 'reports', label: t('reports.catalogue'), count: undefined },
          { id: 'audit', label: t('reports.auditLog'), count: audit.length },
        ]}
        value={tab}
        onChange={(id) => setTab(id as typeof tab)}
      />

      {tab === 'reports' ? (
        <ReportStudio />
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-600/60 p-4">
            <CardHeader title={t('reports.auditLog')} description={t('reports.auditLogDesc')} icon={Activity} />
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-mist-500" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('common.search')} className="h-8 w-[190px] pl-7 text-[11.5px]" />
              </div>
              <Select value={origin} onChange={(event) => setOrigin(event.target.value as typeof origin)} className="h-8 min-w-[135px] text-[11.5px]" aria-label={t('reports.origin')}>
                <option value="all">{t('activity.all')}</option>
                {(['human', 'ai', 'automation', 'system'] as Origin[]).map((item) => (
                  <option key={item} value={item}>{t(`status.origin.${item}`)}</option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="ghost"
                icon={Download}
                onClick={() => {
                  downloadJson(`synapse-audit-${todayIso()}.json`, audit)
                  toast(t('reports.exportNote'), 'success')
                }}
              >
                {t('reports.exportJson')}
              </Button>
            </div>
          </div>

          {audit.length === 0 ? (
            <EmptyState icon={Filter} title={t('activity.noEvents')} description={t('activity.noEventsDesc')} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[11px]">
                <thead>
                  <tr className="border-b border-ink-700/60 text-[9px] uppercase tracking-wider text-mist-500">
                    <th className="px-4 py-2 font-medium">{t('reports.actor')}</th>
                    <th className="px-2 py-2 font-medium">{t('reports.action')}</th>
                    <th className="px-2 py-2 font-medium">{t('reports.target')}</th>
                    <th className="px-2 py-2 font-medium">{t('reports.origin')}</th>
                    <th className="px-4 py-2 font-medium">{t('reports.timestamp')}</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((event) => {
                    const actor = state.users.find((user) => user.id === event.actorId)
                    return (
                      <tr key={event.id} className="border-b border-ink-700/40 last:border-0 hover:bg-ink-800/30">
                        <td className="px-4 py-2">
                          <div className="font-medium text-mist-200">{actor?.name ?? t('common.system')}</div>
                          <div className="text-[9.5px] text-mist-600">{actor?.email.replace(/^.*@/, '@') ?? t('common.system')}</div>
                        </td>
                        <td className="px-2 py-2 font-mono text-[10px] text-cyan-200/80">{event.action}</td>
                        <td className="max-w-[220px] px-2 py-2"><span className="line-clamp-2 text-mist-300">{loc(event.targetLabel)}</span></td>
                        <td className="px-2 py-2">
                          <Badge tone={event.origin === 'ai' ? 'violet' : event.origin === 'automation' ? 'cyan' : event.origin === 'system' ? 'neutral' : 'blue'} className="px-1 text-[8.5px] uppercase">
                            {t(`status.origin.${event.origin}`)}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-mist-400">{fmt.dateTime(event.at)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">
            <span>{t('reports.auditNote')}</span>
            <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3" /> {t('common.demo')}</span>
          </div>
        </Card>
      )}

      <InfoNote tone="amber" icon={ShieldCheck}>{t('reports.reportNote')}</InfoNote>
    </div>
  )
}

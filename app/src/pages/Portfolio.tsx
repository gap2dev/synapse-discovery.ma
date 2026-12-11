import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  Filter,
  FolderKanban,
  LayoutGrid,
  MapPin,
  Rows3,
  Search,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'
import { useApp, useOrgProjects } from '@/state/AppState'
import { useT } from '@/i18n'
import { Badge, Button, Card, DemoBadge, EmptyState, Input, Progress, SectionHeader, Select, healthTone } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Health, ProjectCategory, ProjectPhase } from '@/data/types'

export function PortfolioPage() {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const projects = useOrgProjects()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [phase, setPhase] = useState<'all' | ProjectPhase>('all')
  const [health, setHealth] = useState<'all' | Health>('all')
  const [category, setCategory] = useState<'all' | ProjectCategory>('all')
  const [scope, setScope] = useState<'all' | 'mine'>('all')
  const [view, setView] = useState<'grid' | 'table'>('grid')

  const phases: ProjectPhase[] = ['intake', 'definition', 'planning', 'design', 'procurement', 'execution', 'handover', 'closed']
  const categories: ProjectCategory[] = ['mixed-use', 'hospitality', 'residential', 'commercial']
  const myProjectIds = useMemo(() => {
    const participantId = state.participantId
    if (!participantId) return new Set<string>()
    return new Set(
      state.projectMemberships
        .filter((membership) => membership.participantId === participantId && membership.status === 'active')
        .map((membership) => membership.projectId),
    )
  }, [state.participantId, state.projectMemberships])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return projects.filter((project) => {
      const matchesQuery =
        !term ||
        `${project.name} ${project.code} ${loc(project.location)} ${loc(project.summary)}`.toLowerCase().includes(term)
      return (
        matchesQuery &&
        (phase === 'all' || project.phase === phase) &&
        (health === 'all' || project.health === health) &&
        (category === 'all' || project.category === category) &&
        (scope === 'all' || myProjectIds.has(project.id))
      )
    })
  }, [projects, query, phase, health, category, scope, myProjectIds, loc])

  const hasFilters = query !== '' || phase !== 'all' || health !== 'all' || category !== 'all' || scope !== 'all'
  const totalValue = state.financials
    .filter((record) => projects.some((p) => p.id === record.projectId))
    .reduce((sum, record) => sum + record.planned, 0)

  return (
    <div className="space-y-5 animate-in-soft">
      <SectionHeader
        eyebrow={t('nav.portfolio')}
        title={t('portfolio.title')}
        description={t('portfolio.description')}
        actions={
          <>
            <Badge tone="neutral" icon={FolderKanban}>{t('exec.projectCount', { n: projects.length })}</Badge>
            <Badge tone="amber" icon={SlidersHorizontal}>{t('demo.illustrative')}</Badge>
          </>
        }
      />

      <Card className="p-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-mist-500" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('portfolio.searchPlaceholder')}
              className="pl-8.5"
              aria-label={t('common.search')}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex">
            <Select value={phase} onChange={(event) => setPhase(event.target.value as typeof phase)} aria-label={t('common.status')} className="min-w-[130px]">
              <option value="all">{t('portfolio.allPhases')}</option>
              {phases.map((item) => (
                <option key={item} value={item}>{t(`status.phase.${item}`)}</option>
              ))}
            </Select>
            <Select value={health} onChange={(event) => setHealth(event.target.value as typeof health)} aria-label={t('project.health')} className="min-w-[125px]">
              <option value="all">{t('portfolio.allHealth')}</option>
              {(['on-track', 'attention', 'at-risk'] as Health[]).map((item) => (
                <option key={item} value={item}>{t(`status.health.${item}`)}</option>
              ))}
            </Select>
            <Select value={category} onChange={(event) => setCategory(event.target.value as typeof category)} aria-label={t('common.category')} className="min-w-[130px]">
              <option value="all">{t('portfolio.allCategories')}</option>
              {categories.map((item) => (
                <option key={item} value={item}>{t(`category.${item}`)}</option>
              ))}
            </Select>
            <Select value={scope} onChange={(event) => setScope(event.target.value as typeof scope)} aria-label={t('common.status')} className="min-w-[130px]">
              <option value="all">{t('portfolio.scopeAll')}</option>
              <option value="mine">{t('portfolio.scopeMine')}</option>
            </Select>
          </div>
          <div className="flex items-center gap-1 self-end rounded-lg border border-ink-500/70 bg-ink-800/50 p-0.5 lg:self-auto">
            <button
              onClick={() => setView('grid')}
              aria-pressed={view === 'grid'}
              title={t('common.viewGrid')}
              className={cn('grid size-8 place-items-center rounded-md transition-colors', view === 'grid' ? 'bg-cyan-400/15 text-cyan-200' : 'text-mist-500 hover:text-mist-200')}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              onClick={() => setView('table')}
              aria-pressed={view === 'table'}
              title={t('common.viewTable')}
              className={cn('grid size-8 place-items-center rounded-md transition-colors', view === 'table' ? 'bg-cyan-400/15 text-cyan-200' : 'text-mist-500 hover:text-mist-200')}
            >
              <Rows3 className="size-3.5" />
            </button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3 px-1 text-[10.5px] text-mist-500">
          <span className="flex items-center gap-1"><Filter className="size-3" /> {t('common.showing', { n: filtered.length, total: projects.length })}</span>
          {hasFilters ? (
            <button onClick={() => { setQuery(''); setPhase('all'); setHealth('all'); setCategory('all'); setScope('all') }} className="text-cyan-300 hover:text-cyan-200">
              {t('common.clear')}
            </button>
          ) : null}
          <span className="ml-auto hidden sm:inline">{t('portfolio.compareDesc')}</span>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderKanban}
            title={t('portfolio.empty')}
            description={t('portfolio.emptyDesc')}
            action={<Button onClick={() => { setQuery(''); setPhase('all'); setHealth('all'); setCategory('all'); setScope('all') }}>{t('common.clear')}</Button>}
          />
        </Card>
      ) : view === 'grid' ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project, index) => {
            const milestone = state.milestones.find((m) => m.id === project.nextMilestoneId)
            const owner = state.users.find((u) => u.id === project.ownerId)
            return (
              <motion.button
                key={project.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                whileHover={{ y: -3 }}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="surface group rounded-[var(--radius-panel)] p-4 text-left transition-colors hover:border-cyan-400/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-lg border border-ink-500/60" style={{ backgroundColor: `${project.accent}18`, color: project.accent }}>
                      <Building2 className="size-4" strokeWidth={1.7} />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{project.code}</span>
                        {project.demonstration ? <DemoBadge label={t('demo.demo')} tone="violet" /> : <Badge tone="cyan">{t('portfolio.sourceProject')}</Badge>}
                      </div>
                      <h3 className="mt-0.5 text-[14.5px] font-semibold leading-tight text-mist-100 group-hover:text-white">{project.name}</h3>
                    </div>
                  </div>
                  <ArrowUpRight className="size-4 text-mist-600 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge tone={healthTone[project.health]} dot>{t(`status.health.${project.health}`)}</Badge>
                  <Badge tone="neutral">{t(`status.phase.${project.phase}`)}</Badge>
                  <span className="text-[10px] text-mist-500">{t(`category.${project.category}`)}</span>
                  <span className="text-[10px] text-mist-500">{t('v2.field.recentReports')}: {state.fieldReports.filter((r) => r.projectId === project.id).length}</span>
                </div>

                {(() => {
                  const objs = state.objectives.filter((o) => o.projectId === project.id)
                  const mods = state.workModifications.filter((m) => m.projectId === project.id)
                  const pendingMods = mods.filter((m) => m.status === 'requested' || m.status === 'under-review').length
                  const overdueObj = objs.filter((o) => o.status !== 'completed' && o.targetDate < new Date().toISOString().slice(0, 10)).length
                  if (objs.length === 0 && mods.length === 0) return null
                  return (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[9.5px]">
                      <Badge tone="cyan">{objs.filter((o) => o.status === 'completed').length}/{objs.length} {t('v3.exec.objectives').toLowerCase()}</Badge>
                      {overdueObj > 0 ? <Badge tone="rose">{overdueObj} {t('v3.objectives.overdue').toLowerCase()}</Badge> : null}
                      <Badge tone={pendingMods > 0 ? 'amber' : 'neutral'}>{pendingMods} {t('v3.exec.modificationsPending').toLowerCase()}</Badge>
                    </div>
                  )
                })()}

                <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-relaxed text-mist-400">{loc(project.summary)}</p>

                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-mist-500">
                    <span>{t('common.progress')} · {t('demo.progressNote')}</span>
                    <span className="font-medium text-mist-300 tnum">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} tone={project.health === 'at-risk' ? 'rose' : project.health === 'attention' ? 'amber' : 'emerald'} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-ink-600/60 pt-2.5 text-[10.5px]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-[9px] uppercase tracking-wide text-mist-600"><CalendarClock className="size-2.5" /> {t('portfolio.cardNext')}</div>
                    <div className="mt-0.5 truncate text-mist-300">{milestone ? loc(milestone.name) : '—'}</div>
                    {milestone ? <div className="text-mist-600">{fmt.date(milestone.dueDate)}</div> : null}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-[9px] uppercase tracking-wide text-mist-600"><UserRound className="size-2.5" /> {t('portfolio.cardOwner')}</div>
                    <div className="mt-0.5 truncate text-mist-300">{owner?.name ?? '—'}</div>
                    <div className="flex items-center gap-1 text-mist-600"><MapPin className="size-2.5" /> {loc(project.location)}</div>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-ink-600/70 text-[10px] uppercase tracking-wider text-mist-500">
                  <th className="px-4 py-2.5 font-medium">{t('common.project')}</th>
                  <th className="px-3 py-2.5 font-medium">{t('common.status')}</th>
                  <th className="px-3 py-2.5 font-medium">{t('portfolio.code')}</th>
                  <th className="px-3 py-2.5 font-medium">{t('portfolio.location')}</th>
                  <th className="px-3 py-2.5 font-medium">{t('common.progress')}</th>
                  <th className="px-3 py-2.5 font-medium">{t('portfolio.target')}</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((project) => (
                  <tr key={project.id} className="group border-b border-ink-700/50 text-[12px] last:border-0 hover:bg-ink-800/50">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="size-1.5 rounded-full" style={{ backgroundColor: project.accent }} />
                        <span className="font-medium text-mist-100">{project.name}</span>
                        {project.demonstration ? <Badge tone="violet" className="text-[8.5px] uppercase">{t('demo.demo')}</Badge> : null}
                      </div>
                      <div className="mt-0.5 text-[10px] text-mist-500">{t(`category.${project.category}`)}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge tone={healthTone[project.health]} dot>{t(`status.health.${project.health}`)}</Badge>
                      <div className="mt-0.5 text-[10px] text-mist-500">{t(`status.phase.${project.phase}`)}</div>
                    </td>
                    <td className="px-3 py-2.5 text-mist-400">{project.code}</td>
                    <td className="px-3 py-2.5 text-mist-400">{loc(project.location)}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <Progress value={project.progress} height="h-1" className="w-16" />
                        <span className="text-[10px] text-mist-400 tnum">{project.progress}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-mist-400">{fmt.date(project.targetDate)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <Button size="sm" variant="ghost" onClick={() => navigate(`/projects/${project.id}`)}>
                        {t('common.open')} <ArrowUpRight className="size-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-ink-700/60 px-4 py-2 text-[10px] text-mist-600">
            <span>{t('common.showing', { n: filtered.length, total: projects.length })}</span>
            <span>{t('demo.financialNote')} · {fmt.moneyCompact(totalValue)}</span>
          </div>
        </Card>
      )}
    </div>
  )
}

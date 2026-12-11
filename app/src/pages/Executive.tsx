import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  FileText,
  FolderKanban,
  Gauge,
  GitBranch,
  HardHat,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useApp, useOrgProjects, useOrgClients, useOrgMandates, derivedAlerts, pendingApprovals } from '@/state/AppState'
import { phaseSequence } from '@/data/seed/lifecycle'
import { useT } from '@/i18n'
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, InfoNote, KpiCard, Progress, SectionHeader, healthTone } from '@/components/ui'
import { cn, countLabel } from '@/lib/utils'

const categoryColors: Record<string, string> = {
  permits: '#FBBF24',
  technical: '#22D3EE',
  design: '#8B5CF6',
  legal: '#34D399',
  finance: '#60A5FA',
  reports: '#F472B6',
  validation: '#FB923C',
  procurement: '#94A3B8',
}

export function ExecutivePage() {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const projects = useOrgProjects()
  const navigate = useNavigate()

  const orgProjects = useMemo(() => projects, [projects])
  const openActions = state.actions.filter((a) => orgProjects.some((p) => p.id === a.projectId) && a.status !== 'done')
  const overdueActions = openActions.filter((a) => fmt.isOverdue(a.dueDate))
  const alerts = useMemo(() => derivedAlerts(state).slice(0, 5), [state])
  const approvals = pendingApprovals(state)
  const atRisk = orgProjects.filter((p) => p.health === 'at-risk').length
  const attention = orgProjects.filter((p) => p.health === 'attention').length
  const onTrack = orgProjects.filter((p) => p.health === 'on-track').length

  const clients = useOrgClients()
  const mandates = useOrgMandates()
  const activeMandates = mandates.filter((m) => m.status === 'active')
  const synapseIds = new Set(state.users.filter((u) => u.organizationId === state.organizationId).map((u) => u.id))
  const attentionActions = useMemo(
    () =>
      openActions
        .filter((a) => synapseIds.has(a.ownerId))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 5),
    [openActions, state.users, state.organizationId],
  )
  const deliverables = useMemo(
    () =>
      state.documents
        .filter((d) => orgProjects.some((p) => p.id === d.projectId) && (d.status === 'in-review' || d.status === 'draft'))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 6),
    [state.documents, orgProjects],
  )
  const drafts = state.documents.filter((d) => orgProjects.some((p) => p.id === d.projectId) && d.status === 'draft').length
  const highRisks = state.risks.filter(
    (r) => orgProjects.some((p) => p.id === r.projectId) && r.status === 'open' && r.impact === 'high',
  )
  const pendingDecisions = state.decisions.filter(
    (d) => orgProjects.some((p) => p.id === d.projectId) && d.status === 'pending',
  )
  const phases = phaseSequence
    .map((phase) => ({ phase, count: orgProjects.filter((p) => p.phase === phase).length }))
    .filter((item) => item.count > 0)

  const allocation = useMemo(() => {
    const totals = new Map<string, number>()
    for (const record of state.financials) {
      if (!orgProjects.some((p) => p.id === record.projectId)) continue
      totals.set(record.category, (totals.get(record.category) ?? 0) + record.planned)
    }
    return [...totals.entries()]
      .map(([category, value]) => ({ name: t(`docCategory.${category}`), value, color: categoryColors[category] ?? '#22D3EE' }))
      .sort((a, b) => b.value - a.value)
  }, [state.financials, orgProjects, t])

  const upcoming = useMemo(
    () =>
      state.milestones
        .filter((m) => orgProjects.some((p) => p.id === m.projectId) && m.status !== 'done')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 4),
    [state.milestones, orgProjects],
  )

  const recentAudit = state.audit
    .filter((event) => event.organizationId === state.organizationId)
    .slice(0, 6)

  return (
    <div className="space-y-5 animate-in-soft">
      <SectionHeader
        eyebrow={t('exec.eyebrow')}
        title={t('exec.title')}
        description={t('exec.description')}
        actions={
          <>
            <Button icon={FolderKanban} onClick={() => navigate('/portfolio')}>
              {t('exec.viewPortfolio')}
            </Button>
            <Button variant="primary" icon={BadgeCheck} onClick={() => navigate('/approvals')}>
              {t('exec.viewApprovals')}
              {approvals.length ? (
                <span className="ml-0.5 rounded bg-ink-950/30 px-1.5 text-[10.5px] font-bold">{approvals.length}</span>
              ) : null}
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <KpiCard
          label={t('exec.kpiProjects')}
          value={orgProjects.length}
          icon={FolderKanban}
          meta={t('exec.projectCount', { n: orgProjects.length })}
          footer={
            <div className="flex items-center gap-1.5 text-[10.5px] text-mist-500">
              <span className="size-1.5 rounded-full bg-cyan-300" /> {loc(state.organizations.find((o) => o.id === state.organizationId)?.plan ?? { en: '', fr: '' })}
            </div>
          }
        />
        <KpiCard
          label={t('exec.kpiClients')}
          value={clients.length}
          icon={Building2}
          tone="blue"
          meta={t('exec.mandateMeta', { n: activeMandates.length })}
          footer={
            <button onClick={() => navigate('/clients')} className="flex w-full items-center justify-between text-[10.5px] text-cyan-300 hover:text-cyan-200">
              {t('client.viewProfile')} <ArrowRight className="size-3" />
            </button>
          }
        />
        <KpiCard
          label={t('exec.kpiHealth')}
          value={`${onTrack}/${orgProjects.length}`}
          icon={Gauge}
          tone="emerald"
          meta={
            <span className="flex flex-wrap gap-x-2 gap-y-0.5">
              <span className="text-emerald-300">{t('exec.kpiOnTrack', { n: onTrack })}</span>
              <span className="text-amber-300">{t('exec.kpiAttention', { n: attention })}</span>
              <span className="text-rose-300">{t('exec.kpiAtRisk', { n: atRisk })}</span>
            </span>
          }
          footer={<Progress value={(onTrack / Math.max(1, orgProjects.length)) * 100} tone="emerald" />}
        />
        <KpiCard
          label={t('exec.kpiActions')}
          value={openActions.length}
          icon={ClipboardList}
          tone="amber"
          meta={t('exec.kpiOverdue', { n: overdueActions.length })}
          footer={<Progress value={(overdueActions.length / Math.max(1, openActions.length)) * 100} tone="amber" />}
        />
        <KpiCard
          label={t('exec.kpiDeliverables')}
          value={deliverables.filter((d) => d.status === 'in-review').length}
          icon={FileText}
          tone="cyan"
          meta={t('exec.kpiDraftCount', { n: drafts })}
          footer={<Progress value={(deliverables.length / Math.max(1, state.documents.filter((d) => orgProjects.some((p) => p.id === d.projectId)).length)) * 100} tone="cyan" />}
        />
        <KpiCard
          label={t('exec.kpiApprovals')}
          value={approvals.length}
          icon={BadgeCheck}
          tone="violet"
          meta={t('exec.kpiCritical', { n: approvals.filter((a) => fmt.daysUntil(a.dueDate) < 0).length })}
          footer={
            <button onClick={() => navigate('/approvals')} className="flex w-full items-center justify-between text-[10.5px] text-cyan-300 hover:text-cyan-200">
              {t('common.viewAll')} <ArrowRight className="size-3" />
            </button>
          }
        />
      </div>

      <InfoNote tone="violet" icon={Sparkles} title={t('demo.simulated')}>
        {t('exec.illustrative')}
      </InfoNote>

      <Card className="p-4">
        <CardHeader
          title={t('v2.chain.title')}
          description={t('v2.chain.steps')}
          icon={HardHat}
          action={<Badge tone="amber">{t('v2.label')}</Badge>}
        />
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button onClick={() => navigate('/field')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-cyan-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v2.field.recentReports')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">{state.fieldReports.filter((r) => r.organizationId === state.organizationId).length}</div>
            <div className="mt-0.5 text-[10px] text-cyan-200">{t('v2.field.title')} →</div>
          </button>
          <button onClick={() => navigate('/field')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-amber-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v2.field.verificationRequired')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">
              {state.fieldReports.flatMap((r) => r.observations).filter((o) => o.workStatus === 'incomplete').length}
            </div>
            <div className="mt-0.5 text-[10px] text-amber-200">{t('v2.field.verify')} →</div>
          </button>
          <button onClick={() => navigate('/finance')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-emerald-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v2.finance.requests')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">
              {state.paymentRequests.filter((p) => p.organizationId === state.organizationId && ['submitted', 'in-review', 'missing-info'].includes(p.status)).length}
            </div>
            <div className="mt-0.5 text-[10px] text-emerald-200">{t('v2.finance.title')} →</div>
          </button>
          <button onClick={() => navigate('/finance')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-amber-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v2.finance.reminders')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">
              {state.reminders.filter((r) => r.organizationId === state.organizationId && r.status === 'scheduled').length}
            </div>
            <div className="mt-0.5 text-[10px] text-amber-200">{t('v2.finance.reminders')} →</div>
          </button>
          <button onClick={() => navigate('/finance')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-rose-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v2.finance.escalations')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">
              {state.escalations.filter((e) => e.organizationId === state.organizationId && e.status === 'open').length}
            </div>
            <div className="mt-0.5 text-[10px] text-rose-200">{t('v2.finance.escalations')} →</div>
          </button>
          <button onClick={() => navigate('/participants')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-violet-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v2.participants.title')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">
              {state.participants.filter((p) => p.organizationId === state.organizationId).length}
            </div>
            <div className="mt-0.5 text-[10px] text-violet-200">{t('v2.participants.effective')} →</div>
          </button>
          <button onClick={() => navigate('/portfolio')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-cyan-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v3.exec.objectives')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">{state.objectives.filter((o) => o.organizationId === state.organizationId && o.status === 'completed').length}/{state.objectives.filter((o) => o.organizationId === state.organizationId).length}</div>
            <div className="mt-0.5 text-[10px] text-cyan-200">{state.objectives.filter((o) => o.organizationId === state.organizationId && o.status !== 'completed' && o.targetDate < new Date().toISOString().slice(0,10)).length} {t('v3.exec.overdueObjectives').toLowerCase()}</div>
          </button>
          <button onClick={() => navigate('/approvals')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3 text-left transition-colors hover:border-rose-400/40">
            <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('v3.exec.modificationsPending')}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100">{state.workModifications.filter((m) => m.organizationId === state.organizationId && (m.status === 'requested' || m.status === 'under-review')).length}</div>
            <div className="mt-0.5 text-[10px] text-rose-200">{t('v3.modifications.title')} →</div>
          </button>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="p-4">
            <CardHeader
              title={t('exec.clientPortfolioTitle')}
              description={t('exec.clientPortfolioDesc')}
              icon={BriefcaseBusiness}
              action={<Link to="/clients" className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')} <ChevronRight className="size-3" /></Link>}
            />
            <div className="mt-3 space-y-2">
              {clients.length === 0 ? (
                <EmptyState icon={Building2} title={t('client.empty')} description={t('client.emptyDesc')} className="py-8" />
              ) : (
                clients.map((client) => {
                  const clientMandates = mandates.filter((m) => m.clientId === client.id)
                  const clientProjects = orgProjects.filter((p) => clientMandates.some((m) => m.projectIds.includes(p.id)))
                  return (
                    <Link key={client.id} to={`/clients/${client.id}`} className="group flex items-center gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-ink-500/70 hover:bg-ink-800/50">
                      <span className="grid size-8 shrink-0 place-items-center rounded-md text-[10px] font-bold" style={{ backgroundColor: `${client.accent}22`, color: client.accent }}>
                        {client.shortName.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-[12.5px] font-medium text-mist-100 group-hover:text-white">{client.name}</span>
                          <Badge tone={clientMandates.some((m) => m.status === 'active') ? 'emerald' : 'neutral'} className="text-[9px]">{t(`status.client.${client.status}`)}</Badge>
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-mist-500">{loc(client.sector)} · {countLabel(t, clientMandates.length, 'client.mandateCountOne', 'client.mandateCount')} · {countLabel(t, clientProjects.length, 'client.projectCountOne', 'client.projectCount')}</span>
                      </span>
                      <span className="hidden shrink-0 flex-wrap items-center gap-1 sm:flex">
                        {clientMandates.slice(0, 2).map((mandate) => (
                          <Badge key={mandate.id} tone={mandate.status === 'active' ? 'cyan' : 'violet'} className="text-[9px]">{mandate.code}</Badge>
                        ))}
                      </span>
                      <ChevronRight className="size-3.5 shrink-0 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                    </Link>
                  )
                })
              )}
            </div>
            <p className="mt-3 text-[10px] text-mist-600">{t('client.illustrative')}</p>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <CardHeader
              title={t('exec.attentionTitle')}
              description={t('exec.attentionDesc')}
              icon={AlertTriangle}
              action={<Badge tone="amber">{attentionActions.length}</Badge>}
            />
            <div className="mt-3 space-y-2">
              {attentionActions.length === 0 ? (
                <EmptyState icon={ShieldCheck} title={t('exec.noAttention')} description={t('exec.noAlertsDesc')} className="py-8" />
              ) : (
                attentionActions.map((action) => {
                  const owner = state.users.find((u) => u.id === action.ownerId)
                  const project = orgProjects.find((p) => p.id === action.projectId)
                  return (
                    <Link key={action.id} to={`/projects/${action.projectId}?tab=registers`} className="group flex items-start gap-2.5 rounded-lg border border-ink-600/60 bg-ink-800/40 p-2.5 transition-colors hover:border-ink-500 hover:bg-ink-800/70">
                      <span className={cn('mt-1 size-1.5 shrink-0 rounded-full', action.priority === 'critical' ? 'bg-rose-400' : 'bg-amber-400')} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11.5px] leading-snug text-mist-200 group-hover:text-white">{loc(action.title)}</span>
                        <span className="mt-0.5 block text-[9.5px] text-mist-500">{project?.name} · {owner?.name ?? '—'} · {fmt.dateShort(action.dueDate)}</span>
                      </span>
                      <ChevronRight className="mt-0.5 size-3 shrink-0 text-mist-600" />
                    </Link>
                  )
                })
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <div className="p-4">
            <CardHeader title={t('exec.phasesTitle')} description={t('exec.phasesDesc')} icon={GitBranch} action={<Link to="/portfolio" className="text-[11px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')}</Link>} />
            <div className="mt-3 space-y-2">
              {phases.map((phase) => (
                <div key={phase.phase} className="flex items-center gap-2.5">
                  <span className="w-32 shrink-0 truncate text-[10.5px] text-mist-400">{t(`lifecycle.phase.${phase.phase}`)}</span>
                  <Progress value={(phase.count / Math.max(1, orgProjects.length)) * 100} height="h-1" className="flex-1" />
                  <span className="w-4 shrink-0 text-right text-[10.5px] text-mist-300 tnum">{phase.count}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-mist-600">{t('lifecycle.timelineNote')}</p>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <CardHeader title={t('exec.deliverablesTitle')} description={t('exec.deliverablesDesc')} icon={FileText} action={<Badge tone="amber">{deliverables.length}</Badge>} />
            <div className="mt-3 space-y-2">
              {deliverables.length === 0 ? (
                <EmptyState icon={FileText} title={t('exec.noDeliverables')} description={t('documents.emptyDesc')} className="py-8" />
              ) : (
                deliverables.map((document) => (
                  <Link key={document.id} to={`/projects/${document.projectId}?tab=documents`} className="group flex items-center gap-2 rounded-lg px-1 py-1.5 hover:bg-ink-800/50">
                    <FileText className="size-3.5 shrink-0 text-mist-600" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] text-mist-300 group-hover:text-cyan-200">{loc(document.title)}</span>
                      <span className="block truncate text-[9.5px] text-mist-600">{orgProjects.find((p) => p.id === document.projectId)?.name} · {fmt.dateShort(document.updatedAt)}</span>
                    </span>
                    <Badge tone={document.status === 'in-review' ? 'amber' : 'neutral'} className="shrink-0 text-[9px]">{t(`status.document.${document.status}`)}</Badge>
                  </Link>
                ))
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <CardHeader title={t('exec.risksDecisionsTitle')} description={t('exec.risksDecisionsDesc')} icon={ShieldCheck} />
            <div className="mt-3 space-y-2.5">
              <div className="flex items-center justify-between rounded-lg border border-rose-400/20 bg-rose-400/[0.05] px-3 py-2">
                <span className="text-[11px] text-rose-100/90">{t('exec.openRiskCount', { n: highRisks.length })}</span>
                <Badge tone="rose">{highRisks.length}</Badge>
              </div>
              {highRisks.slice(0, 2).map((risk) => (
                <Link key={risk.id} to={`/projects/${risk.projectId}?tab=registers`} className="group block text-[11px] leading-snug text-mist-300 hover:text-cyan-200">• {loc(risk.title)}</Link>
              ))}
              <div className="flex items-center justify-between rounded-lg border border-violet-400/20 bg-violet-400/[0.05] px-3 py-2">
                <span className="text-[11px] text-violet-100/90">{t('exec.pendingDecisionCount', { n: pendingDecisions.length })}</span>
                <Badge tone="violet">{pendingDecisions.length}</Badge>
              </div>
              {pendingDecisions.slice(0, 2).map((decision) => (
                <Link key={decision.id} to={`/projects/${decision.projectId}?tab=registers`} className="group block text-[11px] leading-snug text-mist-300 hover:text-cyan-200">• {loc(decision.title)}</Link>
              ))}
              {highRisks.length === 0 && pendingDecisions.length === 0 ? (
                <EmptyState icon={ShieldCheck} title={t('exec.noRisksDecisions')} className="py-8" />
              ) : null}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-cyan-200/70">{t('exec.flagshipNote')}</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="p-4">
            <CardHeader
              title={t('exec.healthTitle')}
              description={t('exec.healthDesc')}
              action={
                <Link to="/portfolio" className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200">
                  {t('common.viewAll')} <ChevronRight className="size-3" />
                </Link>
              }
            />
            <div className="mt-4 space-y-2.5">
              {orgProjects.map((project) => {
                const nextMilestone = state.milestones.find((m) => m.id === project.nextMilestoneId)
                const owner = state.users.find((u) => u.id === project.ownerId)
                return (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="group flex items-center gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-ink-500/70 hover:bg-ink-800/50"
                  >
                    <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: project.accent }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[12.5px] font-medium text-mist-100 group-hover:text-white">{project.name}</span>
                        <Badge tone="neutral" className="text-[9.5px]">{project.code}</Badge>
                        <Badge tone={healthTone[project.health]} dot>{t(`status.health.${project.health}`)}</Badge>
                        {project.demonstration ? <Badge tone="violet" className="text-[9px] uppercase">{t('demo.demo')}</Badge> : null}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2.5">
                        <Progress value={project.progress} height="h-1" className="max-w-[240px]" tone={project.health === 'at-risk' ? 'rose' : project.health === 'attention' ? 'amber' : 'emerald'} />
                        <span className="text-[10px] text-mist-500 tnum">{project.progress}%</span>
                        <span className="hidden truncate text-[10px] text-mist-600 sm:inline">{nextMilestone ? loc(nextMilestone.name) : '—'}</span>
                      </div>
                    </div>
                    <div className="hidden shrink-0 items-center gap-2 sm:flex">
                      {owner ? <Avatar name={owner.name} tone={owner.tone} size="sm" /> : null}
                      <ChevronRight className="size-3.5 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                    </div>
                  </Link>
                )
              })}
            </div>
            <p className="mt-3 text-[10px] text-mist-600">{t('demo.progressNote')} · {t('demo.illustrative')}</p>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <CardHeader
              title={t('exec.alertsTitle')}
              description={t('exec.alertsDesc')}
              icon={AlertTriangle}
              action={<Badge tone="rose">{alerts.length}</Badge>}
            />
            <div className="mt-3 space-y-2">
              {alerts.length === 0 ? (
                <EmptyState icon={ShieldCheck} title={t('exec.noAlerts')} description={t('exec.noAlertsDesc')} className="py-8" />
              ) : (
                alerts.map((alert) => (
                  <button
                    key={alert.id}
                    onClick={() => navigate(`/projects/${alert.projectId}?tab=registers`)}
                    className="flex w-full items-start gap-2.5 rounded-lg border border-ink-600/60 bg-ink-800/40 p-2.5 text-left transition-colors hover:border-ink-500 hover:bg-ink-800/70"
                  >
                    <span
                      className={cn(
                        'mt-1 size-1.5 shrink-0 rounded-full',
                        alert.severity === 'critical' ? 'bg-rose-400' : alert.severity === 'high' ? 'bg-amber-400' : 'bg-cyan-400',
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-medium uppercase tracking-wide text-mist-500">{loc(alert.title)}</span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-mist-200">{loc(alert.detail)}</span>
                    </span>
                    <ChevronRight className="mt-1 size-3 shrink-0 text-mist-600" />
                  </button>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="p-4">
            <CardHeader
              title={t('exec.approvalsTitle')}
              description={t('exec.approvalsDesc')}
              icon={BadgeCheck}
              action={<Link to="/approvals" className="text-[11px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')}</Link>}
            />
            <div className="mt-3 divide-y divide-ink-700/60">
              {approvals.length === 0 ? (
                <EmptyState icon={ShieldCheck} title={t('exec.allClear')} description={t('exec.noAlertsDesc')} className="py-8" />
              ) : (
                approvals.slice(0, 4).map((item) => {
                  const requester = state.users.find((u) => u.id === item.requestedBy)
                  const project = state.projects.find((p) => p.id === item.projectId)
                  return (
                    <div key={item.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                      <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg border', item.kind === 'decision' ? 'border-violet-400/25 bg-violet-400/10 text-violet-200' : 'border-amber-400/25 bg-amber-400/10 text-amber-200')}>
                        {item.kind === 'decision' ? <Sparkles className="size-4" /> : <ClipboardList className="size-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12px] font-medium text-mist-100">{loc(item.title)}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                          <span>{project?.name}</span>
                          <span>·</span>
                          <span>{t('exec.due', { date: fmt.date(item.dueDate) })}</span>
                          {requester ? <span className="hidden sm:inline">· {requester.name}</span> : null}
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => navigate('/approvals')}>
                        {t('common.view')}
                      </Button>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <CardHeader title={t('exec.allocationTitle')} description={t('exec.allocationDesc')} icon={CircleDollarSign} />
            <div className="mt-2 h-[168px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={allocation} dataKey="value" nameKey="name" innerRadius={46} outerRadius={68} paddingAngle={2} stroke="none">
                    {allocation.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} fillOpacity={0.85} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#0b1220', border: '1px solid #253552', borderRadius: 10, fontSize: 11 }}
                    itemStyle={{ color: '#cfd8e6' }}
                    formatter={(value: number) => fmt.moneyCompact(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-1 space-y-1">
              {allocation.slice(0, 5).map((entry) => (
                <div key={entry.name} className="flex items-center gap-2 text-[10.5px]">
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="flex-1 truncate text-mist-400">{entry.name}</span>
                  <span className="text-mist-300 tnum">{fmt.moneyCompact(entry.value)}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 border-t border-ink-700/60 pt-2 text-[9.5px] text-mist-600">{t('demo.financialNote')}</div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="p-4">
            <CardHeader title={t('exec.upcomingTitle')} description={t('exec.upcomingDesc')} icon={CalendarClock} />
            <div className="mt-3 space-y-2">
              {upcoming.map((milestone) => {
                const project = state.projects.find((p) => p.id === milestone.projectId)
                const days = fmt.daysUntil(milestone.dueDate)
                return (
                  <Link
                    key={milestone.id}
                    to={`/projects/${milestone.projectId}?tab=planning`}
                    className="flex items-center gap-3 rounded-lg px-1 py-2 hover:bg-ink-800/50"
                  >
                    <span className="grid w-12 shrink-0 place-items-center rounded-md border border-ink-500/60 bg-ink-800/60 py-1">
                      <span className="text-[9px] uppercase text-mist-500">{fmt.month(milestone.dueDate).split(' ')[0]}</span>
                      <span className="text-[13px] font-semibold leading-tight text-mist-100 tnum">{new Date(`${milestone.dueDate}T12:00:00`).getDate()}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] text-mist-200">{loc(milestone.name)}</span>
                      <span className="text-[10px] text-mist-500">{project?.name}</span>
                    </span>
                    <Badge tone={days < 0 ? 'rose' : days < 30 ? 'amber' : 'neutral'}>
                      {days < 0 ? t('time.overdueBy', { n: Math.abs(days) }) : t('time.inDays', { n: days })}
                    </Badge>
                  </Link>
                )
              })}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <CardHeader title={t('exec.activityTitle')} description={t('activity.description')} icon={Activity} action={<Link to="/reports" className="text-[11px] text-cyan-300 hover:text-cyan-200">{t('nav.reports')}</Link>} />
            <div className="mt-3 space-y-2.5">
              {recentAudit.map((event) => {
                const actor = state.users.find((u) => u.id === event.actorId)
                return (
                  <div key={event.id} className="flex gap-2.5">
                    <span className={cn('mt-1 size-1.5 shrink-0 rounded-full', event.origin === 'ai' ? 'bg-violet-400' : event.origin === 'automation' ? 'bg-cyan-400' : 'bg-mist-500')} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11.5px] leading-snug text-mist-300">
                        <span className="font-medium text-mist-200">{actor?.name ?? t('common.system')}</span>{' '}
                        <span className="text-mist-500">{event.action.replace(/\./g, ' ')}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-mist-600">
                        <span className="truncate">{loc(event.targetLabel)}</span>
                        <span>·</span>
                        <span>{fmt.relative(event.at)}</span>
                        <Badge tone={event.origin === 'ai' ? 'violet' : event.origin === 'automation' ? 'cyan' : 'neutral'} className="ml-0.5 px-1 text-[8.5px] uppercase">
                          {t(`status.origin.${event.origin}`)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

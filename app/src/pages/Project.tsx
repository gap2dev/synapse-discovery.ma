import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Flag,
  FolderKanban,
  GitBranch,
  Gauge,
  HardHat,
  MapPin,
  Plus,
  ShieldAlert,
  Sparkles,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { derivedAlerts, mandatesForProject, pendingApprovals, useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  InfoNote,
  Progress,
  StatusBadge,
  Tabs,
  healthTone,
} from '@/components/ui'
import { FadeIn } from '@/components/Animated'
import { DocumentLibrary } from '@/features/DocumentLibrary'
import { StakeholderDirectory } from '@/features/StakeholderDirectory'
import { RegisterBoard, ActionCreateDialog } from '@/features/Registers'
import { PlanningBoard } from '@/features/Planning'
import { WorkflowBoard } from '@/features/WorkflowBoard'
import { ReportStudio } from '@/features/ReportStudio'
import { LifecycleBoard, PhaseTrack } from '@/features/LifecycleBoard'
import { RelationshipChain } from '@/features/RelationshipChain'
import { ObjectivesPanel } from '@/features/ObjectivesPanel'
import { ModificationsPanel } from '@/features/ModificationsPanel'
import { cn } from '@/lib/utils'
import type { DocCategory, Origin } from '@/data/types'

const tabIds = ['overview', 'lifecycle', 'planning', 'objectives', 'modifications', 'documents', 'stakeholders', 'financials', 'registers', 'workflows', 'activity', 'reports'] as const
type TabId = (typeof tabIds)[number]

export function ProjectPage() {
  const { projectId = '' } = useParams()
  const { state, role } = useApp()
  const { t, loc, fmt } = useT()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [actionOpen, setActionOpen] = useState(false)
  const [originFilter, setOriginFilter] = useState<'all' | Origin>('all')

  const project = state.projects.find((item) => item.id === projectId && item.organizationId === state.organizationId)

  const rawTab = params.get('tab') as TabId | null
  const activeTab: TabId = rawTab && tabIds.includes(rawTab) ? rawTab : 'overview'

  const setTab = (tab: string) => {
    const next = new URLSearchParams(params)
    next.set('tab', tab)
    next.delete('upload')
    setParams(next, { replace: true })
  }

  const clearUpload = useCallback(() => {
    const next = new URLSearchParams(params)
    next.delete('upload')
    setParams(next, { replace: true })
  }, [params, setParams])

  if (!project) {
    return (
      <Card className="mx-auto mt-10 max-w-lg">
        <EmptyState
          icon={FolderKanban}
          title={t('project.notFound')}
          description={t('project.notFoundDesc')}
          action={<Button icon={ArrowLeft} onClick={() => navigate('/portfolio')}>{t('project.back')}</Button>}
        />
      </Card>
    )
  }

  const owner = state.users.find((user) => user.id === project.ownerId)
  const nextMilestone = state.milestones.find((milestone) => milestone.id === project.nextMilestoneId)
  const projectDocuments = state.documents.filter((doc) => doc.projectId === project.id)
  const projectActions = state.actions.filter((action) => action.projectId === project.id)
  const projectTasks = state.tasks.filter((task) => task.projectId === project.id)
  const projectRisks = state.risks.filter((risk) => risk.projectId === project.id)
  const projectIssues = state.issues.filter((issue) => issue.projectId === project.id)
  const projectDecisions = state.decisions.filter((decision) => decision.projectId === project.id)
  const projectStakeholders = state.stakeholders.filter((stakeholder) => stakeholder.projectIds.includes(project.id))
  const projectMandates = mandatesForProject(state, project.id)
  const primaryMandate = projectMandates[0]
  const mandateClient = primaryMandate ? state.clients.find((client) => client.id === primaryMandate.clientId) : undefined
  const projectRuns = state.workflowRuns.filter((run) => run.projectId === project.id)
  const projectApprovals = pendingApprovals(state).filter((item) => item.projectId === project.id)
  const alerts = derivedAlerts(state, project.id)

  const entityIds = useMemo(() => {
    const ids = new Set<string>([project.id])
    for (const item of projectDocuments) ids.add(item.id)
    for (const item of projectTasks) ids.add(item.id)
    for (const item of projectActions) ids.add(item.id)
    for (const item of projectRisks) ids.add(item.id)
    for (const item of projectIssues) ids.add(item.id)
    for (const item of projectDecisions) ids.add(item.id)
    for (const item of projectRuns) ids.add(item.id)
    return ids
  }, [project.id, projectDocuments, projectTasks, projectActions, projectRisks, projectIssues, projectDecisions, projectRuns])

  const projectAudit = state.audit.filter(
    (event) => event.organizationId === state.organizationId && entityIds.has(event.targetId),
  )
  const filteredAudit = originFilter === 'all' ? projectAudit : projectAudit.filter((event) => event.origin === originFilter)

  const openActions = projectActions.filter((action) => action.status !== 'done')
  const docsInReview = projectDocuments.filter((doc) => doc.status === 'in-review')
  const openRisks = projectRisks.filter((risk) => risk.status === 'open')
  const pendingDecisions = projectDecisions.filter((decision) => decision.status === 'pending')
  const milestones = state.milestones
    .filter((milestone) => milestone.projectId === project.id)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const financials = state.financials.filter((record) => record.projectId === project.id)
  const totals = financials.reduce(
    (acc, record) => ({ planned: acc.planned + record.planned, committed: acc.committed + record.committed, actual: acc.actual + record.actual }),
    { planned: 0, committed: 0, actual: 0 },
  )
  const chartData = useMemo(() => {
    const map = new Map<DocCategory, { planned: number; committed: number; actual: number }>()
    for (const record of financials) {
      const current = map.get(record.category) ?? { planned: 0, committed: 0, actual: 0 }
      map.set(record.category, {
        planned: current.planned + record.planned,
        committed: current.committed + record.committed,
        actual: current.actual + record.actual,
      })
    }
    return [...map.entries()].map(([category, values]) => ({ name: t(`docCategory.${category}`), ...values }))
  }, [financials, t])

  const canViewFinance = ['owner', 'org-admin', 'finance', 'project-director'].includes(role)

  const tabs = tabIds.map((id) => ({
    id,
    label: t(`project.tab.${id}`),
    count:
      id === 'documents' ? docsInReview.length : id === 'registers' ? openActions.length + openRisks.length : id === 'workflows' ? projectRuns.filter((run) => run.status === 'in-progress').length : undefined,
  }))

  return (
    <div className="space-y-4 animate-in-soft">
      <Link to="/portfolio" className="inline-flex items-center gap-1.5 text-[11.5px] text-mist-500 transition-colors hover:text-cyan-300">
        <ArrowLeft className="size-3.5" /> {t('project.back')}
      </Link>

      <Card className="overflow-hidden">
        <div className="relative p-4 sm:p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-60" style={{ background: `radial-gradient(600px 120px at 10% 0%, ${project.accent}22, transparent)` }} />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-mist-500">{project.code}</span>
                <Badge tone={healthTone[project.health]} dot>{t(`status.health.${project.health}`)}</Badge>
                <Badge tone="neutral">{t(`status.phase.${project.phase}`)}</Badge>
                {project.demonstration ? <Badge tone="violet">{t('demo.demonstrationProject')}</Badge> : <Badge tone="amber">{t('demo.sourceObserved')}</Badge>}
                {project.flagship ? <Badge tone="cyan" icon={Sparkles}>{t('demo.flagship')}</Badge> : null}
              </div>
              <h1 className="mt-1.5 font-display text-[24px] font-semibold leading-tight text-mist-100 sm:text-[28px]">{project.name}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-2.5 text-[11.5px] text-mist-500">
                <span className="inline-flex items-center gap-1"><MapPin className="size-3" /> {loc(project.location)}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1"><UserRound className="size-3" /> {owner?.name}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1"><CalendarClock className="size-3" /> {t('project.targetDate')}: {fmt.date(project.targetDate)}</span>
                {mandateClient ? (
                  <>
                    <span>·</span>
                    <Link to={`/clients/${mandateClient.id}`} className="inline-flex items-center gap-1 hover:text-cyan-300"><Building2 className="size-3" /> {mandateClient.name}</Link>
                  </>
                ) : null}
                {primaryMandate ? (
                  <>
                    <span>·</span>
                    <Link to={`/mandates/${primaryMandate.id}`} className="inline-flex items-center gap-1 hover:text-cyan-300"><BriefcaseBusiness className="size-3" /> {primaryMandate.code}</Link>
                  </>
                ) : null}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" icon={Plus} onClick={() => setActionOpen(true)}>{t('project.newAction')}</Button>
              <Button size="sm" variant="outline" icon={FileText} onClick={() => setTab('reports')}>{t('project.generateReport')}</Button>
              <Button size="sm" variant="outline" icon={HardHat} onClick={() => navigate(`/field?project=${project.id}`)}>{t('nav.field')}</Button>
              <Button size="sm" variant="outline" icon={Users} onClick={() => navigate('/participants')}>{t('nav.participants')}</Button>
              <Button size="sm" variant="outline" icon={Wallet} onClick={() => navigate(`/finance?project=${project.id}`)}>{t('nav.finance')}</Button>
              <Button size="sm" variant="primary" icon={Sparkles} onClick={() => navigate(`/ai?project=${project.id}`)}>{t('nav.ai')}</Button>
            </div>
          </div>

          <div className="relative mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-mist-600"><span>{t('project.health')}</span><Gauge className="size-3" /></div>
              <div className="mt-1 flex items-center gap-2">
                <Progress value={project.progress} height="h-1.5" tone={project.health === 'at-risk' ? 'rose' : project.health === 'attention' ? 'amber' : 'emerald'} className="flex-1" />
                <span className="text-[10.5px] font-medium text-mist-300 tnum">{project.progress}%</span>
              </div>
              <div className="mt-1 text-[9px] text-mist-600">{t('demo.progressNote')}</div>
            </div>
            <button onClick={() => setTab('planning')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5 text-left transition-colors hover:border-cyan-400/30">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-mist-600"><span>{t('project.nextMilestone')}</span><Flag className="size-3" /></div>
              <div className="mt-1 truncate text-[11.5px] font-medium text-mist-200">{nextMilestone ? loc(nextMilestone.name) : '—'}</div>
              <div className="text-[9.5px] text-mist-500">{nextMilestone ? fmt.date(nextMilestone.dueDate) : ''}</div>
            </button>
            <button onClick={() => setTab('documents')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5 text-left transition-colors hover:border-cyan-400/30">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-mist-600"><span>{t('exec.kpiApprovals')}</span><BadgeCheck className="size-3" /></div>
              <div className="mt-1 text-[15px] font-semibold text-mist-100 tnum">{projectApprovals.length}</div>
              <div className="text-[9.5px] text-mist-500">{t('project.docsInReview')}: {docsInReview.length}</div>
            </button>
            <button onClick={() => setTab('registers')} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5 text-left transition-colors hover:border-cyan-400/30">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-mist-600"><span>{t('exec.kpiActions')}</span><ClipboardList className="size-3" /></div>
              <div className="mt-1 text-[15px] font-semibold text-mist-100 tnum">{openActions.length}</div>
              <div className="text-[9.5px] text-mist-500">{t('project.pendingDecisions')}: {pendingDecisions.length}</div>
            </button>
          </div>
        </div>
        <div className="border-t border-ink-600/60 px-2">
          <Tabs items={tabs} value={activeTab} onChange={setTab} className="border-0" />
        </div>
      </Card>

      {activeTab === 'overview' ? (
        <FadeIn className="space-y-4">
          <Card className="p-4">
            <CardHeader
              title={t('engagement.title')}
              description={t('engagement.description')}
              icon={GitBranch}
              action={<Badge tone="cyan">{t(`lifecycle.phase.${project.phase}`)}</Badge>}
            />
            <div className="mt-3">
              <RelationshipChain
                nodes={[
                  ...(mandateClient ? [{ id: mandateClient.id, label: mandateClient.name, sublabel: t('client.profile'), to: `/clients/${mandateClient.id}`, accent: mandateClient.accent, tone: 'cyan' as const }] : []),
                  ...projectMandates.slice(0, 2).map((mandate) => ({ id: mandate.id, label: loc(mandate.title), sublabel: mandate.code, to: `/mandates/${mandate.id}` })),
                  { id: project.id, label: project.name, sublabel: project.code, to: `/projects/${project.id}`, accent: project.accent },
                ]}
              />
            </div>
            <div className="mt-4 border-t border-ink-600/60 pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5px] font-semibold uppercase tracking-wider text-mist-500">{t('lifecycle.phaseTitle')}</span>
                <button onClick={() => setTab('lifecycle')} className="inline-flex items-center gap-1 text-[10.5px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')} <ArrowUpRight className="size-3" /></button>
              </div>
              <div className="mt-2"><PhaseTrack phase={project.phase} compact /></div>
            </div>
            {project.flagship ? (
              <div className="mt-3 rounded-lg border border-violet-400/20 bg-violet-400/[0.05] p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-violet-200/90"><Sparkles className="size-3" /> {t('engagement.journeyTitle')}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-mist-400">{t('engagement.journeyDesc')}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {mandateClient ? <Link to={`/clients/${mandateClient.id}`}><Badge tone="violet" icon={Building2}>{t('engagement.stepClient')}</Badge></Link> : null}
                  {primaryMandate ? <Link to={`/mandates/${primaryMandate.id}`}><Badge tone="violet" icon={BriefcaseBusiness}>{t('engagement.stepMandate')}</Badge></Link> : null}
                  <button onClick={() => setTab('lifecycle')}><Badge tone="cyan" icon={GitBranch}>{t('engagement.stepLifecycle')}</Badge></button>
                  <button onClick={() => setTab('stakeholders')}><Badge tone="cyan" icon={Users}>{t('engagement.stepStakeholders')}</Badge></button>
                  <button onClick={() => setTab('documents')}><Badge tone="cyan" icon={FileText}>{t('engagement.stepDocuments')}</Badge></button>
                  <button onClick={() => setTab('reports')}><Badge tone="cyan" icon={BadgeCheck}>{t('engagement.stepReports')}</Badge></button>
                </div>
              </div>
            ) : null}
          </Card>

          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <div className="p-4">
                <CardHeader title={t('project.summary')} description={t('project.sourceNote')} icon={FileText} />
                <p className="mt-3 text-[12.5px] leading-relaxed text-mist-300">{loc(project.summary)}</p>
                <div className="mt-3">
                  <div className="mb-1.5 text-[9.5px] uppercase tracking-wider text-mist-600">{t('project.components')}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {project.components.map((component, index) => (
                      <Badge key={index} tone="neutral">{loc(component)}</Badge>
                    ))}
                  </div>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <MiniMetric icon={ClipboardList} label={t('project.openActions')} value={String(openActions.length)} onClick={() => setTab('registers')} />
                  <MiniMetric icon={FileText} label={t('project.docsInReview')} value={String(docsInReview.length)} onClick={() => setTab('documents')} />
                  <MiniMetric icon={ShieldAlert} label={t('project.openRisks')} value={String(openRisks.length)} onClick={() => setTab('registers')} />
                  <MiniMetric icon={BadgeCheck} label={t('project.pendingDecisions')} value={String(pendingDecisions.length)} onClick={() => setTab('registers')} />
                </div>
              </div>
            </Card>

            <Card>
              <div className="p-4">
                <CardHeader title={t('exec.alertsTitle')} description={t('exec.alertsDesc')} icon={AlertTriangle} action={<Badge tone="rose">{alerts.length}</Badge>} />
                <div className="mt-3 space-y-2">
                  {alerts.length === 0 ? (
                    <EmptyState icon={CheckCircle2} title={t('exec.noAlerts')} description={t('exec.noAlertsDesc')} className="py-8" />
                  ) : (
                    alerts.slice(0, 5).map((alert) => (
                      <div key={alert.id} className="flex items-start gap-2 rounded-lg border border-ink-600/60 bg-ink-800/40 p-2.5">
                        <span className={cn('mt-1 size-1.5 shrink-0 rounded-full', alert.severity === 'critical' ? 'bg-rose-400' : alert.severity === 'high' ? 'bg-amber-400' : 'bg-cyan-400')} />
                        <div className="min-w-0">
                          <div className="text-[9px] font-medium uppercase tracking-wide text-mist-500">{loc(alert.title)}</div>
                          <div className="mt-0.5 text-[11.5px] leading-snug text-mist-200">{loc(alert.detail)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Card>
              <div className="p-4">
                <CardHeader title={t('project.milestones')} description={t('planning.timelineDesc')} icon={Flag} action={<button onClick={() => setTab('planning')} className="text-[10.5px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')}</button>} />
                <div className="mt-3 space-y-2">
                  {milestones.slice(0, 5).map((milestone) => (
                    <div key={milestone.id} className="flex items-center gap-2">
                      <span className={cn('size-1.5 shrink-0 rounded-full', milestone.status === 'done' ? 'bg-emerald-400' : milestone.status === 'late' ? 'bg-rose-400' : 'bg-cyan-400/70')} />
                      <span className="min-w-0 flex-1 truncate text-[11.5px] text-mist-300">{loc(milestone.name)}</span>
                      <span className="text-[9.5px] text-mist-600">{fmt.dateShort(milestone.dueDate)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card>
              <div className="p-4">
                <CardHeader title={t('project.keyStakeholders')} description={t('stakeholders.description')} icon={Users} action={<button onClick={() => setTab('stakeholders')} className="text-[10.5px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')}</button>} />
                <div className="mt-3 space-y-2">
                  {projectStakeholders.slice(0, 5).map((stakeholder) => (
                    <button key={stakeholder.id} onClick={() => setTab('stakeholders')} className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left hover:bg-ink-800/50">
                      <Avatar name={stakeholder.name} size="xs" tone="#22D3EE" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] text-mist-200">{stakeholder.name}</span>
                        <span className="block truncate text-[9.5px] text-mist-500">{stakeholder.company}</span>
                      </span>
                      <span className="text-[9px] uppercase tracking-wide text-mist-600">{t(`stakeholderType.${stakeholder.type}`)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            <Card>
              <div className="p-4">
                <CardHeader title={t('project.recentActivity')} description={t('activity.description')} icon={Activity} action={<button onClick={() => setTab('activity')} className="text-[10.5px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')}</button>} />
                <div className="mt-3 space-y-2.5">
                  {projectAudit.slice(0, 5).map((event) => (
                    <div key={event.id} className="flex gap-2">
                      <span className={cn('mt-1 size-1.5 shrink-0 rounded-full', event.origin === 'ai' ? 'bg-violet-400' : event.origin === 'automation' ? 'bg-cyan-400' : 'bg-mist-500')} />
                      <div className="min-w-0">
                        <div className="truncate text-[11px] text-mist-300">{loc(event.targetLabel)}</div>
                        <div className="text-[9px] text-mist-600">{event.action.replace(/\./g, ' ')} · {fmt.relative(event.at)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          <InfoNote tone="amber" icon={AlertTriangle}>{t('project.illustrative')}</InfoNote>
        </FadeIn>
      ) : null}

      {activeTab === 'lifecycle' ? <LifecycleBoard projectId={project.id} /> : null}

      {activeTab === 'planning' ? <PlanningBoard projectId={project.id} /> : null}

      {activeTab === 'objectives' ? <ObjectivesPanel projectId={project.id} /> : null}

      {activeTab === 'modifications' ? <ModificationsPanel projectId={project.id} /> : null}

      {activeTab === 'documents' ? (
        <DocumentLibrary projectId={project.id} autoUpload={params.get('upload') === '1'} onUploadOpened={clearUpload} />
      ) : null}

      {activeTab === 'stakeholders' ? <StakeholderDirectory projectId={project.id} /> : null}

      {activeTab === 'financials' ? (
        canViewFinance ? (
          <div className="space-y-4">
            <InfoNote tone="amber" icon={CircleDollarSign} title={t('financials.notice')}>{t('financials.noticeDesc')}</InfoNote>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <KpiBox label={t('financials.planned')} value={fmt.money(totals.planned)} />
              <KpiBox label={t('financials.committed')} value={fmt.money(totals.committed)} />
              <KpiBox label={t('financials.actual')} value={fmt.money(totals.actual)} />
              <KpiBox label={t('financials.variance')} value={fmt.money(totals.planned - totals.actual)} tone="emerald" />
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <Card className="p-4">
                <CardHeader title={t('financials.chartPlannedVsActual')} description={t('financials.description')} icon={CircleDollarSign} />
                <div className="mt-3 h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                      <CartesianGrid stroke="#1b2740" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#7f8ea8', fontSize: 9 }} axisLine={false} tickLine={false} interval={0} angle={-12} textAnchor="end" height={42} />
                      <YAxis tick={{ fill: '#7f8ea8', fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(value) => fmt.moneyCompact(Number(value))} width={58} />
                      <Tooltip
                        contentStyle={{ background: '#0b1220', border: '1px solid #253552', borderRadius: 10, fontSize: 11 }}
                        formatter={(value) => fmt.moneyCompact(Number(value))}
                      />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Bar dataKey="planned" name={t('financials.planned')} fill="#60A5FA" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="committed" name={t('financials.committed')} fill="#22D3EE" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="actual" name={t('financials.actual')} fill="#34D399" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              <Card className="p-4">
                <CardHeader title={t('financials.budgetLines')} description={t('financials.footnote')} icon={ClipboardList} />
                <div className="mt-3 space-y-2">
                  {financials.map((record) => (
                    <div key={record.id} className="rounded-lg border border-ink-600/50 bg-ink-800/40 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11.5px] text-mist-200">{loc(record.label)}</span>
                        <StatusBadge status={record.status} group="financial" label={t(`status.financial.${record.status}`)} />
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Progress value={(record.actual / Math.max(1, record.planned)) * 100} height="h-1" tone="cyan" className="flex-1" />
                        <span className="text-[9.5px] text-mist-500 tnum">{fmt.moneyCompact(record.actual)} / {fmt.moneyCompact(record.planned)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
            <InfoNote tone="neutral" icon={ShieldAlert} title={t('financials.restricted')}>{t('financials.restrictedDesc')}</InfoNote>
          </div>
        ) : (
          <Card>
            <EmptyState icon={ShieldAlert} title={t('financials.restricted')} description={t('financials.restrictedDesc')} />
          </Card>
        )
      ) : null}

      {activeTab === 'registers' ? <RegisterBoard projectId={project.id} /> : null}

      {activeTab === 'workflows' ? <WorkflowBoard projectId={project.id} /> : null}

      {activeTab === 'activity' ? (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-600/60 p-3">
            <CardHeader title={t('activity.title')} description={t('activity.description')} icon={Activity} />
            <Tabs
              items={[
                { id: 'all', label: t('activity.all') },
                { id: 'human', label: t('activity.human') },
                { id: 'ai', label: t('activity.ai') },
                { id: 'automation', label: t('activity.automation') },
                { id: 'system', label: t('activity.system') },
              ]}
              value={originFilter}
              onChange={(id) => setOriginFilter(id as typeof originFilter)}
              className="border-0"
            />
          </div>
          <div className="divide-y divide-ink-700/60">
            {filteredAudit.length === 0 ? (
              <EmptyState icon={Activity} title={t('activity.noEvents')} description={t('activity.noEventsDesc')} />
            ) : (
              filteredAudit.map((event) => {
                const actor = state.users.find((user) => user.id === event.actorId)
                return (
                  <div key={event.id} className="flex items-start gap-3 px-4 py-2.5">
                    <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', event.origin === 'ai' ? 'bg-violet-400' : event.origin === 'automation' ? 'bg-cyan-400' : event.origin === 'system' ? 'bg-mist-500' : 'bg-blue-400')} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11.5px] font-medium text-mist-200">{actor?.name ?? t('common.system')}</span>
                        <span className="text-[10.5px] text-mist-500">{event.action.replace(/\./g, ' ')}</span>
                        <Badge tone={event.origin === 'ai' ? 'violet' : event.origin === 'automation' ? 'cyan' : 'neutral'} className="px-1 text-[8.5px] uppercase">{t(`status.origin.${event.origin}`)}</Badge>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                        <span className="truncate">{loc(event.targetLabel)}</span>
                        <span>·</span>
                        <span>{fmt.dateTime(event.at)}</span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      ) : null}

      {activeTab === 'reports' ? <ReportStudio projectId={project.id} compact /> : null}

      <ActionCreateDialog open={actionOpen} onClose={() => setActionOpen(false)} projectId={project.id} />
      <div className="flex items-center justify-between border-t border-ink-700/60 pt-3 text-[10px] text-mist-600">
        <span>{t('project.sourceNote')}</span>
        <Link to="/ai" className="inline-flex items-center gap-1 text-mist-500 hover:text-cyan-300"><Bot className="size-3" /> {t('nav.ai')} <ArrowUpRight className="size-3" /></Link>
      </div>
    </div>
  )
}

function MiniMetric({ icon: Icon, label, value, onClick }: { icon: typeof ClipboardList; label: string; value: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 rounded-lg border border-ink-600/60 bg-ink-800/40 px-2.5 py-2 text-left transition-colors hover:border-cyan-400/30 hover:bg-ink-800/70">
      <span className="grid size-7 place-items-center rounded-md border border-ink-500/60 bg-ink-700/40 text-cyan-300"><Icon className="size-3.5" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[9px] uppercase tracking-wider text-mist-600">{label}</span>
        <span className="block text-[14px] font-semibold leading-tight text-mist-100 tnum">{value}</span>
      </span>
      <ArrowUpRight className="size-3 text-mist-600" />
    </button>
  )
}

function KpiBox({ label, value, tone }: { label: string; value: string; tone?: 'emerald' }) {
  return (
    <Card className="p-3.5">
      <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className={cn('mt-1 font-display text-[20px] font-semibold leading-tight tnum', tone === 'emerald' ? 'text-emerald-300' : 'text-mist-100')}>{value}</div>
    </Card>
  )
}

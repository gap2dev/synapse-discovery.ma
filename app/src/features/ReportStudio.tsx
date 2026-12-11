import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  HardHat,
  Landmark,
  Printer,
  Wallet,
  ShieldAlert,
  Target,
  Timer,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp, pendingApprovals } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  InfoNote,
  Progress,
  Select,
  StatusBadge,
  healthTone,
} from '@/components/ui'
import type { Tone } from '@/components/ui'
import { Spinner } from '@/components/Animated'
import { downloadJson } from '@/lib/utils'
import { todayIso } from '@/lib/utils'

type ReportType = 'project' | 'portfolio' | 'daily' | 'risk' | 'field' | 'payment' | 'objective' | 'modification'

interface CatalogueEntry {
  id: ReportType
  titleKey: string
  descKey: string
  icon: LucideIcon
}

const catalogue: CatalogueEntry[] = [
  { id: 'project', titleKey: 'reports.projectReport', descKey: 'reports.projectReportDesc', icon: FileText },
  { id: 'portfolio', titleKey: 'reports.portfolioReport', descKey: 'reports.portfolioReportDesc', icon: BarChart3 },
  { id: 'daily', titleKey: 'reports.dailyRoutine', descKey: 'reports.dailyRoutineDesc', icon: Timer },
  { id: 'risk', titleKey: 'reports.riskReport', descKey: 'reports.riskReportDesc', icon: ShieldAlert },
  { id: 'field', titleKey: 'v2.field.title', descKey: 'v2.field.description', icon: HardHat },
  { id: 'payment', titleKey: 'v2.finance.title', descKey: 'v2.finance.description', icon: Wallet },
  { id: 'objective', titleKey: 'v3.reports.objectiveTitle', descKey: 'v3.reports.objectiveDesc', icon: Target },
  { id: 'modification', titleKey: 'v3.reports.modificationTitle', descKey: 'v3.reports.modificationDesc', icon: Wrench },
]

export function ReportStudio({ projectId, compact = false }: { projectId?: string; compact?: boolean }) {
  const { state, toast } = useApp()
  const { t, fmt } = useT()
  const orgProjects = state.projects.filter((project) => project.organizationId === state.organizationId)
  const [scopeId, setScopeId] = useState(projectId ?? state.projectId)
  const [generating, setGenerating] = useState<ReportType | null>(null)
  const [generated, setGenerated] = useState<{ type: ReportType; at: string; scope: string } | null>(null)

  const project = orgProjects.find((item) => item.id === (projectId ?? scopeId)) ?? orgProjects[0]
  const scopeName = project?.name ?? state.organizations.find((org) => org.id === state.organizationId)?.name ?? ''

  const generate = (type: ReportType) => {
    setGenerating(type)
    setGenerated(null)
    window.setTimeout(() => {
      setGenerating(null)
      setGenerated({ type, at: new Date().toISOString(), scope: scopeName })
      toast(t('reports.generated'), 'success')
    }, 1100)
  }

  const currentType = generated?.type ?? null

  return (
    <div className={compact ? 'space-y-3' : 'grid gap-4 lg:grid-cols-[300px_1fr]'}>
      <Card className={compact ? 'p-3' : 'h-fit p-3'}>
        <CardHeader title={t('reports.catalogue')} description={t('reports.catalogueDesc')} icon={FileSpreadsheet} className="px-1 pt-1" />
        {!projectId ? (
          <div className="mt-3 px-1">
            <div className="mb-1 text-[10px] uppercase tracking-wider text-mist-500">{t('reports.selectProject')}</div>
            <Select value={project?.id ?? ''} onChange={(event) => setScopeId(event.target.value)} className="h-8 text-[11.5px]">
              {orgProjects.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </Select>
          </div>
        ) : null}
        <div className={compact ? 'mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4' : 'mt-2 space-y-1'}>
          {catalogue.map((entry) => {
            const Icon = entry.icon
            const busy = generating === entry.id
            const active = currentType === entry.id
            return (
              <button
                key={entry.id}
                onClick={() => generate(entry.id)}
                disabled={generating !== null}
                className={`group flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  active ? 'border-cyan-400/30 bg-cyan-400/[0.07]' : 'border-transparent hover:border-ink-500/60 hover:bg-ink-800/60'
                } disabled:opacity-60`}
              >
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border ${active ? 'border-cyan-400/30 text-cyan-200' : 'border-ink-500/60 text-mist-400 group-hover:text-cyan-200'}`}>
                  {busy ? <Spinner className="[&_svg]:size-3.5" /> : <Icon className="size-3.5" strokeWidth={1.7} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-medium text-mist-200">{t(entry.titleKey)}</span>
                  <span className="mt-0.5 block text-[10px] leading-snug text-mist-500">{t(entry.descKey)}</span>
                </span>
              </button>
            )
          })}
        </div>
        <InfoNote tone="amber" icon={ShieldAlert} className="mt-2">{t('reports.reportNote')}</InfoNote>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-600/60 px-4 py-3">
          <CardHeader
            title={t('reports.preview')}
            description={generated ? t('reports.generatedOn', { date: fmt.dateTime(generated.at) }) : t('reports.noReportDesc')}
            icon={FileText}
          />
          <div className="flex items-center gap-2">
            {generated ? <Badge tone="violet" dot>{t('reports.demoStamp')}</Badge> : null}
            <Button
              size="sm"
              variant="ghost"
              icon={Download}
              disabled={!generated}
              onClick={() => {
                if (!generated) return
                downloadJson(`synapse-${generated.type}-${todayIso()}.json`, buildReportPayload(generated.type, state, project?.id))
                toast(t('reports.exportNote'), 'warning')
              }}
            >
              {t('reports.exportJson')}
            </Button>
            <Button size="sm" variant="ghost" icon={Printer} disabled={!generated} onClick={() => window.print()}>{t('reports.print')}</Button>
          </div>
        </div>

        <div className="p-4 print:bg-white print:text-black">
          {!generated ? (
            <EmptyState icon={FileSpreadsheet} title={t('reports.noReport')} description={t('reports.noReportDesc')} />
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-600/50 pb-3">
                <div>
                  <div className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-amber-300/90">{t('reports.watermark')}</div>
                  <h3 className="mt-1 font-display text-[18px] font-semibold text-mist-100">{t(catalogue.find((entry) => entry.id === generated.type)?.titleKey ?? 'reports.preview')}</h3>
                  <p className="text-[11px] text-mist-500">{t('reports.generatedFor', { name: generated.scope })} · {t('reports.generatedOn', { date: fmt.dateTime(generated.at) })}</p>
                </div>
                <Badge tone="amber">{t('demo.illustrative')}</Badge>
              </div>

              {generated.type === 'project' && project ? <ProjectReport projectId={project.id} /> : null}
              {generated.type === 'portfolio' ? <PortfolioReport /> : null}
              {generated.type === 'daily' && project ? <DailyReport projectId={project.id} /> : null}
              {generated.type === 'risk' && project ? <RiskReport projectId={project.id} /> : null}
              {generated.type === 'field' && project ? <FieldOperationsReport projectId={project.id} /> : null}
              {generated.type === 'payment' && project ? <PaymentCoordinationReport projectId={project.id} /> : null}
              {generated.type === 'objective' && project ? <ObjectiveProgressReport projectId={project.id} /> : null}
              {generated.type === 'modification' && project ? <WorkModificationReport projectId={project.id} /> : null}

              <div className="border-t border-ink-600/50 pt-2 text-[9.5px] leading-relaxed text-mist-600">{t('reports.reportNote')}</div>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

function Section({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <section>
      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">
        <Icon className="size-3.5" /> {title}
      </div>
      {children}
    </section>
  )
}

function ProjectReport({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const project = state.projects.find((item) => item.id === projectId)
  if (!project) return null
  const owner = state.users.find((user) => user.id === project.ownerId)
  const milestones = state.milestones.filter((item) => item.projectId === projectId).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const actions = state.actions.filter((item) => item.projectId === projectId && item.status !== 'done')
  const risks = state.risks.filter((item) => item.projectId === projectId && item.status === 'open')
  const decisions = state.decisions.filter((item) => item.projectId === projectId && item.status === 'pending')
  const approvals = pendingApprovals(state).filter((item) => item.projectId === projectId)
  const financials = state.financials.filter((item) => item.projectId === projectId)
  const planned = financials.reduce((sum, item) => sum + item.planned, 0)
  const committed = financials.reduce((sum, item) => sum + item.committed, 0)
  const actual = financials.reduce((sum, item) => sum + item.actual, 0)

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-4">
        <MiniStat label={t('project.health')} value={t(`status.health.${project.health}`)} tone={healthTone[project.health]} />
        <MiniStat label={t('common.progress')} value={`${project.progress}%`} />
        <MiniStat label={t('common.owner')} value={owner?.name ?? '—'} />
        <MiniStat label={t('project.targetDate')} value={fmt.date(project.targetDate)} />
      </div>
      <Section title={t('reports.summarySection')} icon={FileText}>
        <p className="text-[12px] leading-relaxed text-mist-300">{loc(project.summary)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Badge tone={healthTone[project.health]} dot>{t(`status.health.${project.health}`)}</Badge>
          <Badge tone="neutral">{t(`status.phase.${project.phase}`)}</Badge>
          <Badge tone="amber">{t('demo.progressNote')}</Badge>
        </div>
      </Section>
      <Section title={t('reports.planningSection')} icon={Timer}>
        <div className="space-y-1.5">
          {milestones.map((milestone) => (
            <div key={milestone.id} className="flex items-center gap-2 rounded border border-ink-600/60 bg-ink-800/40 px-2.5 py-1.5 text-[11.5px]">
              <span className="flex-1 text-mist-200">{loc(milestone.name)}</span>
              <span className="text-[10px] text-mist-500">{fmt.date(milestone.dueDate)}</span>
              <StatusBadge status={milestone.status} group="milestone" label={t(`status.milestone.${milestone.status}`)} />
            </div>
          ))}
        </div>
      </Section>
      <div className="grid gap-3 sm:grid-cols-2">
        <Section title={t('reports.registerSection')} icon={ShieldAlert}>
          <div className="space-y-1 text-[11px] text-mist-300">
            <ReportLine label={t('registers.actions')} value={String(actions.length)} />
            <ReportLine label={t('registers.risks')} value={String(risks.length)} />
            <ReportLine label={t('registers.decisions')} value={String(decisions.length)} />
          </div>
          <ul className="mt-2 space-y-1">
            {[...actions.slice(0, 4), ...risks.slice(0, 2)].map((item) => (
              <li key={item.id} className="truncate text-[10.5px] text-mist-400">· {loc(item.title)}</li>
            ))}
          </ul>
        </Section>
        <Section title={t('reports.approvalsSection')} icon={CheckCircle2}>
          {approvals.length === 0 ? (
            <p className="text-[11px] text-mist-500">{t('reports.noData')}</p>
          ) : (
            <ul className="space-y-1">
              {approvals.slice(0, 5).map((item) => (
                <li key={item.id} className="truncate text-[10.5px] text-mist-400">· {loc(item.title)}</li>
              ))}
            </ul>
          )}
        </Section>
      </div>
      <Section title={t('reports.financialSection')} icon={Landmark}>
        <div className="grid gap-2 sm:grid-cols-3">
          <MiniStat label={t('financials.planned')} value={fmt.moneyCompact(planned)} />
          <MiniStat label={t('financials.committed')} value={fmt.moneyCompact(committed)} />
          <MiniStat label={t('financials.actual')} value={fmt.moneyCompact(actual)} />
        </div>
        <p className="mt-1.5 text-[9.5px] text-mist-600">{t('financials.footnote')}</p>
      </Section>
    </div>
  )
}

function PortfolioReport() {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const projects = state.projects.filter((project) => project.organizationId === state.organizationId)
  const onTrack = projects.filter((project) => project.health === 'on-track').length
  const attention = projects.filter((project) => project.health === 'attention').length
  const atRisk = projects.filter((project) => project.health === 'at-risk').length
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-4">
        <MiniStat label={t('exec.kpiProjects')} value={String(projects.length)} />
        <MiniStat label={t('status.health.on-track')} value={String(onTrack)} tone="emerald" />
        <MiniStat label={t('status.health.attention')} value={String(attention)} tone="amber" />
        <MiniStat label={t('status.health.at-risk')} value={String(atRisk)} tone="rose" />
      </div>
      <Section title={t('reports.summarySection')} icon={BarChart3}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[11px]">
            <thead>
              <tr className="border-b border-ink-600/60 text-[9px] uppercase tracking-wider text-mist-500">
                <th className="py-1.5 pr-2 font-medium">{t('common.project')}</th>
                <th className="px-2 py-1.5 font-medium">{t('common.status')}</th>
                <th className="px-2 py-1.5 font-medium">{t('common.progress')}</th>
                <th className="px-2 py-1.5 font-medium">{t('project.targetDate')}</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b border-ink-700/50 last:border-0">
                  <td className="py-1.5 pr-2 text-mist-200">{project.name}</td>
                  <td className="px-2 py-1.5"><Badge tone={healthTone[project.health]} dot>{t(`status.health.${project.health}`)}</Badge></td>
                  <td className="px-2 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <Progress value={project.progress} height="h-1" className="w-14" />
                      <span className="text-[9.5px] text-mist-500 tnum">{project.progress}%</span>
                    </div>
                  </td>
                  <td className="px-2 py-1.5 text-mist-400">{fmt.date(project.targetDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[10px] text-mist-500">{t('exec.healthDesc')} · {loc(state.organizations.find((org) => org.id === state.organizationId)?.plan ?? { en: '', fr: '' })}</p>
      </Section>
    </div>
  )
}

function DailyReport({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const runs = state.workflowRuns.filter((run) => run.projectId === projectId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  if (runs.length === 0) return <EmptyState icon={Timer} title={t('workflows.noRuns')} description={t('workflows.noRunsDesc')} className="py-6" />
  return (
    <div className="space-y-3">
      {runs.map((run) => {
        const template = state.workflowTemplates.find((item) => item.id === run.templateId)
        const done = run.items.filter((item) => item.done).length
        return (
          <div key={run.id} className="rounded-lg border border-ink-600/60 bg-ink-800/40 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-mist-100">{template ? loc(template.name) : run.templateId}</span>
              <span className="text-[10px] text-mist-500">{fmt.date(run.date)} · {done}/{run.items.length}</span>
            </div>
            <ul className="mt-1.5 grid gap-1 sm:grid-cols-2">
              {run.items.map((item) => (
                <li key={item.id} className={`flex items-center gap-1.5 text-[10.5px] ${item.done ? 'text-emerald-300/80' : 'text-mist-400'}`}>
                  <span className={`size-1.5 rounded-full ${item.done ? 'bg-emerald-400' : 'bg-amber-400/70'}`} />
                  <span className="truncate">{loc(item.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

function RiskReport({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc } = useT()
  const risks = state.risks.filter((risk) => risk.projectId === projectId)
  const issues = state.issues.filter((issue) => issue.projectId === projectId)
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Section title={t('registers.risks')} icon={ShieldAlert}>
        <div className="space-y-1.5">
          {risks.map((risk) => (
            <div key={risk.id} className="rounded border border-ink-600/60 bg-ink-800/40 px-2 py-1.5">
              <div className="text-[11px] text-mist-200">{loc(risk.title)}</div>
              <div className="mt-0.5 flex gap-1.5 text-[9px] text-mist-500">
                <span>{t('registers.probability')}: {t(`status.probability.${risk.probability}`)}</span>
                <span>·</span>
                <span>{t('registers.impact')}: {t(`status.impact.${risk.impact}`)}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title={t('registers.issues')} icon={Activity}>
        <div className="space-y-1.5">
          {issues.map((issue) => (
            <div key={issue.id} className="rounded border border-ink-600/60 bg-ink-800/40 px-2 py-1.5">
              <div className="text-[11px] text-mist-200">{loc(issue.title)}</div>
              <div className="mt-0.5 text-[9px] text-mist-500">{t(`status.issue.${issue.status}`)} · {t(`status.priority.${issue.severity}`)}</div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: Tone }) {
  const color = tone === 'emerald' ? 'text-emerald-300' : tone === 'amber' ? 'text-amber-300' : tone === 'rose' ? 'text-rose-300' : 'text-mist-100'
  return (
    <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 px-2.5 py-2">
      <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className={`mt-0.5 text-[12.5px] font-semibold tnum ${color}`}>{value}</div>
    </div>
  )
}

function ReportLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-ink-700/50 py-1 last:border-0">
      <span className="text-mist-500">{label}</span>
      <span className="font-medium text-mist-200 tnum">{value}</span>
    </div>
  )
}

function buildReportPayload(type: ReportType, state: ReturnType<typeof useApp>['state'], projectId?: string) {
  const projects = state.projects.filter((project) => project.organizationId === state.organizationId)
  return {
    reportType: type,
    generatedAt: new Date().toISOString(),
    disclaimer: 'ILLUSTRATIVE DEMONSTRATION REPORT — not a Synapse operational record.',
    organization: state.organizations.find((org) => org.id === state.organizationId)?.name,
    project: projectId ? state.projects.find((project) => project.id === projectId)?.name : undefined,
    projects: type === 'portfolio' ? projects : undefined,
    milestones: projectId ? state.milestones.filter((item) => item.projectId === projectId) : undefined,
    actions: projectId ? state.actions.filter((item) => item.projectId === projectId) : undefined,
    risks: projectId ? state.risks.filter((item) => item.projectId === projectId) : undefined,
    decisions: projectId ? state.decisions.filter((item) => item.projectId === projectId) : undefined,
    approvals: pendingApprovals(state),
    financials: projectId ? state.financials.filter((item) => item.projectId === projectId) : undefined,
    workflowRuns: projectId ? state.workflowRuns.filter((item) => item.projectId === projectId) : undefined,
    fieldReports: projectId ? state.fieldReports.filter((item) => item.projectId === projectId) : undefined,
    evidence: projectId ? state.evidence.filter((item) => item.projectId === projectId) : undefined,
    verifications: projectId ? state.verifications.filter((item) => item.projectId === projectId) : undefined,
    paymentRequests: projectId ? state.paymentRequests.filter((item) => item.projectId === projectId) : undefined,
    invoices: projectId ? state.invoices.filter((item) => item.projectId === projectId) : undefined,
    reminders: projectId ? state.reminders.filter((item) => item.projectId === projectId) : undefined,
    escalations: projectId ? state.escalations.filter((item) => item.projectId === projectId) : undefined,
    objectives: projectId ? state.objectives.filter((item) => item.projectId === projectId) : undefined,
    workModifications: projectId ? state.workModifications.filter((item) => item.projectId === projectId) : undefined,
  }
}

function FieldOperationsReport({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const reports = state.fieldReports.filter((r) => r.projectId === projectId)
  const observations = reports.flatMap((r) => r.observations)
  const evidence = state.evidence.filter((e) => e.projectId === projectId)
  const verifications = state.verifications.filter((v) => v.projectId === projectId)
  const reminders = state.reminders.filter((r) => r.projectId === projectId)
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <MiniStat label={t('v2.field.recentReports')} value={String(reports.length)} />
        <MiniStat label={t('v2.field.observations')} value={String(observations.length)} />
        <MiniStat label={t('v2.field.evidence')} value={String(evidence.length)} />
        <MiniStat label={t('v2.field.verify')} value={String(verifications.length)} />
      </div>
      <Section title={t('v2.field.recentReports')} icon={HardHat}>
        {reports.length === 0 ? (
          <p className="text-[11px] text-mist-500">{t('v2.field.noReports')}</p>
        ) : (
          <div className="space-y-2">
            {reports.map((report) => (
              <div key={report.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-mist-100">{loc(report.title)}</span>
                  <StatusBadge status={report.status} group="fieldReport" label={t(`v2.fieldReportStatus.${report.status}`)} />
                </div>
                <p className="mt-1 text-[11px] text-mist-400">{loc(report.summary)}</p>
                {report.aiSummary ? <p className="mt-1 text-[10.5px] text-violet-200">AI · {loc(report.aiSummary)}</p> : null}
                <div className="mt-2 space-y-1">
                  {report.observations.map((o) => (
                    <div key={o.id} className="flex flex-wrap items-center gap-2 text-[10.5px] text-mist-300">
                      <Badge tone="neutral">{t(`v2.observationType.${o.type}`)}</Badge>
                      <span className="min-w-0 flex-1 truncate">{loc(o.title)}</span>
                      <Badge tone={o.workStatus === 'complete' ? 'emerald' : 'amber'}>{t(`v2.workStatus.${o.workStatus}`)}</Badge>
                      {o.dueDate ? <span>{fmt.date(o.dueDate)}</span> : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
      <Section title={t('v2.finance.reminders')} icon={FileText}>
        {reminders.length === 0 ? (
          <p className="text-[11px] text-mist-500">{t('v2.field.noReports')}</p>
        ) : (
          <div className="space-y-1.5">
            {reminders.map((r) => (
              <div key={r.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5 text-[11px] text-mist-300">
                <div className="text-[10.5px] text-mist-500">{r.dueDate ? fmt.date(r.dueDate) : '—'}</div>
                <div className="mt-0.5">{loc(r.note)}</div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}

function PaymentCoordinationReport({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const requests = state.paymentRequests.filter((p) => p.projectId === projectId)
  const invoices = state.invoices.filter((i) => i.projectId === projectId)
  const escalations = state.escalations.filter((e) => e.projectId === projectId)
  const total = requests.reduce((sum, p) => sum + p.amount, 0)
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat label={t('v2.finance.requests')} value={String(requests.length)} />
        <MiniStat label={t('v2.finance.invoices')} value={String(invoices.length)} />
        <MiniStat label={t('v2.finance.amount')} value={fmt.moneyCompact(total)} />
      </div>
      <Section title={t('v2.finance.requests')} icon={Landmark}>
        <div className="space-y-2">
          {requests.map((request) => (
            <div key={request.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-mist-100">{loc(request.title)}</span>
                <StatusBadge status={request.status} group="paymentRequest" label={t(`v2.paymentStatus.${request.status}`)} />
              </div>
              <div className="mt-1 flex flex-wrap gap-3 text-[10.5px] text-mist-400">
                <span>{fmt.money(request.amount)}</span>
                <span>{t('approvals.due')} {fmt.date(request.dueDate)}</span>
                <span>{t('v2.finance.supporting')}: {request.supportingDocIds.length}</span>
                {request.missingDocs.length ? <span className="text-amber-200">{t('v2.finance.missing')}: {request.missingDocs.length}</span> : null}
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title={t('v2.finance.escalations')} icon={Activity}>
        {escalations.length === 0 ? (
          <p className="text-[11px] text-mist-500">—</p>
        ) : (
          escalations.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-2 border-b border-ink-700/50 py-1.5 text-[10.5px] text-mist-300">
              <Badge tone="amber">L{e.level}</Badge>
              <span className="min-w-0 flex-1 truncate">{loc(e.reason)}</span>
              <span>{fmt.dateTime(e.at)}</span>
            </div>
          ))
        )}
      </Section>
      <InfoNote tone="amber">{t('v2.finance.noTransfer')}</InfoNote>
    </div>
  )
}

function ObjectiveProgressReport({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const objectives = state.objectives.filter((o) => o.projectId === projectId)
  const completed = objectives.filter((o) => o.status === 'completed').length
  const overdue = objectives.filter((o) => o.status !== 'completed' && o.targetDate < new Date().toISOString().slice(0, 10)).length
  const avg = objectives.length ? Math.round(objectives.reduce((s, o) => s + o.progress, 0) / objectives.length) : 0
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <MiniStat label={t('v3.objectives.total')} value={String(objectives.length)} />
        <MiniStat label={t('v3.objectiveStatus.completed')} value={String(completed)} tone="emerald" />
        <MiniStat label={t('v3.objectives.overdue')} value={String(overdue)} tone={overdue ? 'rose' : undefined} />
        <MiniStat label={t('v3.reports.avgProgress')} value={`${avg}%`} tone="cyan" />
      </div>
      <Section title={t('v3.reports.objectiveSection')} icon={Target}>
        {objectives.length === 0 ? <p className="text-[11px] text-mist-500">{t('v3.objectives.none')}</p> : (
          <div className="space-y-2">
            {objectives.map((o) => (
              <div key={o.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-mist-100">{loc(o.title)}</span>
                  <Badge tone={o.status === 'completed' ? 'emerald' : o.status === 'delayed' ? 'rose' : o.status === 'in-progress' ? 'cyan' : 'neutral'}>{t(`v3.objectiveStatus.${o.status}` as never)}</Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-3 text-[10.5px] text-mist-500">
                  <span>{t('v3.objectives.progress')}: {o.progress}%</span>
                  <span>{t('v3.objectives.target')}: {fmt.date(o.targetDate)}</span>
                  <span>{t('v3.objectives.responsible')}: {o.responsibleIds.length}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}

function WorkModificationReport({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const mods = state.workModifications.filter((m) => m.projectId === projectId)
  const pending = mods.filter((m) => m.status === 'requested' || m.status === 'under-review').length
  const approved = mods.filter((m) => ['approved','assigned','in-progress','completed','verified'].includes(m.status)).length
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <MiniStat label={t('v3.modifications.title')} value={String(mods.length)} />
        <MiniStat label={t('v3.reports.pendingMods')} value={String(pending)} tone={pending ? 'amber' : undefined} />
        <MiniStat label={t('v3.modificationStatus.approved')} value={String(approved)} tone="emerald" />
        <MiniStat label={t('v3.modificationStatus.rejected')} value={String(mods.filter((m)=>m.status==='rejected').length)} tone="rose" />
      </div>
      <Section title={t('v3.reports.modificationSection')} icon={Wrench}>
        {mods.length === 0 ? <p className="text-[11px] text-mist-500">{t('v3.modifications.none')}</p> : (
          <div className="space-y-2">
            {mods.map((m) => {
              const participant = state.participants.find((p) => p.id === m.affectedParticipantId)
              return (
                <div key={m.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-mist-100">{loc(m.title)}</span>
                    <div className="flex gap-1.5">
                      <Badge tone={m.type === 'additional-work' ? 'violet' : 'neutral'}>{t(`v3.modificationType.${m.type}` as never)}</Badge>
                      <Badge tone={m.status === 'rejected' ? 'rose' : m.status === 'requested' || m.status === 'under-review' ? 'amber' : 'emerald'}>{t(`v3.modificationStatus.${m.status}` as never)}</Badge>
                    </div>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-[10.5px] text-mist-500">
                    <span>{participant?.name ?? '—'}</span>
                    <span>{t('common.deadline')}: {fmt.date(m.deadline)}</span>
                    <span>{t('v3.modifications.history')}: {m.history.length}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Section>
    </div>
  )
}


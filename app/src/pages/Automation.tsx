import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  FileClock,
  PauseCircle,
  Play,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  InfoNote,
  Modal,
  SectionHeader,
  Select,
  StatusBadge,
} from '@/components/ui'
import { SimulatedProgress, useSimulatedTask } from '@/components/Animated'
import { cn } from '@/lib/utils'
import type { Automation, AutomationRun } from '@/data/types'

export function AutomationPage() {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [filter, setFilter] = useState<'all' | Automation['status']>('all')
  const [active, setActive] = useState<Automation | null>(null)
  const [scopeId, setScopeId] = useState(state.projectId)
  const [selectedRun, setSelectedRun] = useState<AutomationRun | null>(null)
  const runner = useSimulatedTask()

  const orgProjects = state.projects.filter((project) => project.organizationId === state.organizationId)
  const automations = state.automations.filter((automation) => filter === 'all' || automation.status === filter)
  const runs = useMemo(() => state.automationRuns.slice(0, 12), [state.automationRuns])

  const steps = useMemo(
    () => [t('automation.trigger'), t('automation.inputs'), t('automation.recordsProcessed'), t('automation.runSummary')],
    [t],
  )

  const openRun = (automation: Automation) => {
    setActive(automation)
    setScopeId(state.projectId)
    runner.reset()
  }

  const run = () => {
    if (!active) return
    runner.start(steps, 1500)
    window.setTimeout(() => {
      dispatch({ type: 'automation-run', automationId: active.id, projectId: scopeId })
      toast(t('automation.simulationDone'), 'success')
      setActive(null)
      runner.reset()
    }, 1560)
  }

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Workflow className="size-3.5" /> {t('automation.managedBy')}</>}
        title={t('automation.title')}
        description={t('automation.description')}
        actions={
          <div className="flex items-center gap-1 rounded-lg border border-ink-600/70 bg-ink-850/60 p-0.5">
            {(['all', 'active', 'attention', 'paused'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                  filter === status ? 'bg-cyan-400/15 text-cyan-100' : 'text-mist-400 hover:text-mist-200',
                )}
              >
                {status === 'all' ? t('automation.allAutomations') : t(`status.automation.${status}`)}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {automations.map((automation) => {
          const automationRuns = state.automationRuns.filter((item) => item.automationId === automation.id)
          return (
            <Card key={automation.id} interactive className="flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-lg border',
                    automation.status === 'active' ? 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200'
                      : automation.status === 'attention' ? 'border-amber-400/25 bg-amber-400/10 text-amber-200'
                        : 'border-ink-500/60 bg-ink-700/40 text-mist-400',
                  )}>
                    {automation.status === 'paused' ? <PauseCircle className="size-4" /> : automation.status === 'attention' ? <AlertTriangle className="size-4" /> : <Zap className="size-4" />}
                  </span>
                  <div>
                    <h3 className="text-[13px] font-semibold leading-tight text-mist-100">{loc(automation.name)}</h3>
                    <div className="mt-0.5 text-[9.5px] uppercase tracking-wider text-mist-500">{loc(automation.category)}</div>
                  </div>
                </div>
                <StatusBadge status={automation.status} group="automation" label={t(`status.automation.${automation.status}`)} />
              </div>
              <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-mist-400">{loc(automation.purpose)}</p>
              <div className="mt-2.5 space-y-1 text-[10px] text-mist-500">
                <div className="flex items-start gap-1.5"><Clock className="mt-0.5 size-3 shrink-0" /><span className="line-clamp-1">{loc(automation.trigger)}</span></div>
                <div className="flex items-start gap-1.5"><Activity className="mt-0.5 size-3 shrink-0" /><span>{t('automation.lastRunAt')}: {automation.lastRunAt ? fmt.relative(automation.lastRunAt) : '—'}</span></div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {automation.requiresApproval ? <Badge tone="violet">{t('automation.requiresApproval')}</Badge> : <Badge tone="neutral">{t('automation.runsTotal', { n: automationRuns.length })}</Badge>}
                {automation.status === 'attention' ? <Badge tone="amber" dot>{t('status.automation.attention')}</Badge> : null}
              </div>
              <div className="mt-auto flex items-center gap-2 pt-3">
                <Button size="sm" variant="primary" icon={Play} disabled={automation.status === 'paused'} onClick={() => openRun(automation)}>
                  {t('automation.runSimulation')}
                </Button>
                <Button size="sm" variant="ghost" icon={FileClock} onClick={() => setSelectedRun(
                  state.automationRuns.find((item) => item.automationId === automation.id) ?? {
                    id: 'preview',
                    automationId: automation.id,
                    projectId: state.projectId,
                    startedAt: new Date().toISOString(),
                    durationMs: 0,
                    status: 'completed',
                    summary: automation.purpose,
                    recordsProcessed: 0,
                    warnings: [],
                    requiresApproval: automation.requiresApproval,
                  },
                )}>
                  {t('automation.runHistory')}
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('automation.runHistory')} description={t('automation.historyDesc')} icon={RefreshCw} />
          </div>
          {runs.length === 0 ? (
            <EmptyState icon={RefreshCw} title={t('automation.noRuns')} description={t('automation.noRunsDesc')} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[11px]">
                <thead>
                  <tr className="border-b border-ink-700/60 text-[9px] uppercase tracking-wider text-mist-500">
                    <th className="px-4 py-2 font-medium">{t('automation.automation')}</th>
                    <th className="px-2 py-2 font-medium">{t('automation.project')}</th>
                    <th className="px-2 py-2 font-medium">{t('automation.executedAt')}</th>
                    <th className="px-2 py-2 font-medium">{t('automation.duration')}</th>
                    <th className="px-4 py-2 font-medium">{t('automation.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => {
                    const automation = state.automations.find((item) => item.id === run.automationId)
                    const project = state.projects.find((item) => item.id === run.projectId)
                    return (
                      <tr key={run.id} onClick={() => setSelectedRun(run)} className="cursor-pointer border-b border-ink-700/40 last:border-0 hover:bg-ink-800/40">
                        <td className="px-4 py-2 font-medium text-mist-200">{automation ? loc(automation.name) : run.automationId}</td>
                        <td className="px-2 py-2 text-mist-400">{project?.name ?? '—'}</td>
                        <td className="px-2 py-2 text-mist-400">{fmt.dateTime(run.startedAt)}</td>
                        <td className="px-2 py-2 text-mist-400 tnum">{(run.durationMs / 1000).toFixed(1)}s</td>
                        <td className="px-4 py-2"><StatusBadge status={run.status} group="automationRun" label={t(`status.automationRun.${run.status}`)} /></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('automation.simulatedNote')}</div>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('automation.configurationTitle')} description={t('automation.configurationDesc')} icon={Settings2} />
          <div className="mt-3 space-y-2.5">
            <div className="rounded-lg border border-cyan-400/20 bg-cyan-400/[0.04] p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-cyan-200/90">
                <Sparkles className="size-3" /> {t('automation.clientRules')}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-400">{t('automation.clientRulesDesc')}</p>
              <Button size="sm" variant="ghost" className="mt-1.5 px-0" onClick={() => toast(t('automation.clientConfigDesc'), 'default')}>{t('automation.clientConfig')} <ArrowRight className="size-3" /></Button>
            </div>
            <div className="rounded-lg border border-violet-400/20 bg-violet-400/[0.04] p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-violet-200/90">
                <ShieldCheck className="size-3" /> {t('automation.synapseLogic')}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-400">{t('automation.synapseLogicDesc')}</p>
            </div>
            <InfoNote tone="amber" icon={AlertTriangle}>{t('automation.operatorNote')}</InfoNote>
          </div>
        </Card>
      </div>

      <Modal
        open={active !== null}
        onClose={() => { setActive(null); runner.reset() }}
        title={active ? loc(active.name) : ''}
        subtitle={t('automation.simulateDesc')}
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <Badge tone="amber" dot>{t('demo.simulated')}</Badge>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => { setActive(null); runner.reset() }}>{t('common.cancel')}</Button>
              <Button variant="primary" icon={Play} disabled={runner.running} onClick={run}>
                {runner.running ? t('common.running') : t('automation.runSimulation')}
              </Button>
            </div>
          </div>
        }
      >
        {active ? (
          runner.running ? (
            <SimulatedProgress steps={steps} step={runner.step} />
          ) : (
            <div className="space-y-3">
              <InfoNote tone="violet" icon={Bot}>{loc(active.purpose)}</InfoNote>
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label={t('automation.trigger')}>
                  <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 px-2.5 py-2 text-[11.5px] text-mist-300">{loc(active.trigger)}</div>
                </Field>
                <Field label={t('automation.project')}>
                  <Select value={scopeId} onChange={(event) => setScopeId(event.target.value)}>
                    {orgProjects.map((project) => (
                      <option key={project.id} value={project.id}>{project.name}</option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div>
                <div className="mb-1 text-[9.5px] uppercase tracking-wider text-mist-500">{t('automation.inputs')}</div>
                <div className="flex flex-wrap gap-1.5">
                  {active.inputs.map((input, index) => (
                    <Badge key={index} tone="neutral">{loc(input)}</Badge>
                  ))}
                </div>
              </div>
              {active.requiresApproval ? <InfoNote tone="amber" icon={ShieldCheck}>{t('automation.approvalNote')}</InfoNote> : null}
              <InfoNote tone="neutral" icon={Zap}>{t('automation.simulatedNote')}</InfoNote>
            </div>
          )
        ) : null}
      </Modal>

      <Modal
        open={selectedRun !== null}
        onClose={() => setSelectedRun(null)}
        title={t('automation.runDetail')}
        subtitle={selectedRun ? (() => { const automation = state.automations.find((item) => item.id === selectedRun.automationId); return automation ? loc(automation.name) : undefined })() : undefined}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setSelectedRun(null)}>{t('common.close')}</Button>}
      >
        {selectedRun ? (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <Mini label={t('automation.status')} value={<StatusBadge status={selectedRun.status} group="automationRun" label={t(`status.automationRun.${selectedRun.status}`)} />} />
              <Mini label={t('automation.duration')} value={<span className="tnum">{(selectedRun.durationMs / 1000).toFixed(1)}s</span>} />
              <Mini label={t('automation.recordsProcessed')} value={<span className="tnum">{selectedRun.recordsProcessed}</span>} />
            </div>
            <div>
              <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('automation.runSummary')}</div>
              <p className="mt-1 text-[12px] leading-relaxed text-mist-300">{loc(selectedRun.summary)}</p>
            </div>
            <div>
              <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{t('automation.warnings')}</div>
              {selectedRun.warnings.length === 0 ? (
                <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-emerald-300/90"><CheckCircle2 className="size-3.5" /> {t('automation.noWarnings')}</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {selectedRun.warnings.map((warning, index) => (
                    <li key={index} className="flex items-start gap-1.5 text-[11.5px] text-amber-300/90"><AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> {loc(warning)}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5 text-[10px] text-mist-500">
              <div>{t('automation.runId')}: <span className="font-mono text-mist-400">{selectedRun.id}</span></div>
              <div className="mt-0.5">{t('automation.executedAt')}: {fmt.dateTime(selectedRun.startedAt)}</div>
              <div className="mt-1 text-mist-600">{t('automation.technicalNote')}</div>
            </div>
          </div>
        ) : null}
      </Modal>

      <InfoNote tone="neutral" icon={Workflow}>{t('automation.fallback')} — {t('automation.fallbackDesc')}</InfoNote>
    </div>
  )
}

function Mini({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
      <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className="mt-0.5 text-[12px] font-medium text-mist-200">{value}</div>
    </div>
  )
}

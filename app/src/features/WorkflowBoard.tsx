import { useEffect, useMemo, useState } from 'react'
import {
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ListChecks,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  InfoNote,
  Modal,
  Progress,
  Select,
  StatusBadge,
} from '@/components/ui'
import { cn, todayIso } from '@/lib/utils'

export function WorkflowBoard({ projectId: fixedProjectId }: { projectId?: string }) {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const orgProjects = state.projects.filter((p) => p.organizationId === state.organizationId)
  const [scopeId, setScopeId] = useState(fixedProjectId ?? state.projectId)
  const [startOpen, setStartOpen] = useState(false)
  const [templateId, setTemplateId] = useState(state.workflowTemplates[0]?.id ?? '')
  const [assigneeId, setAssigneeId] = useState('')
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null)

  const activeProjectId = fixedProjectId ?? scopeId
  const project = orgProjects.find((p) => p.id === activeProjectId) ?? orgProjects[0]

  useEffect(() => {
    if (fixedProjectId) setScopeId(fixedProjectId)
  }, [fixedProjectId])

  const templates = state.workflowTemplates.filter((template) => template.organizationId === state.organizationId)
  const runs = useMemo(
    () =>
      state.workflowRuns
        .filter((run) => run.projectId === project?.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.workflowRuns, project?.id],
  )

  const selectedRun = runs.find((run) => run.id === selectedRunId) ?? runs[0] ?? null
  const selectedTemplate = selectedRun
    ? state.workflowTemplates.find((template) => template.id === selectedRun.templateId)
    : null
  const assignee = selectedRun ? state.users.find((user) => user.id === selectedRun.assigneeId) : null
  const members = state.users.filter((user) => user.organizationId === state.organizationId)
  const selectedTemplateDef = templates.find((template) => template.id === templateId) ?? templates[0]
  const startAssignee = assigneeId || members[0]?.id || ''

  useEffect(() => {
    if (!selectedRunId && runs[0]) setSelectedRunId(runs[0].id)
  }, [runs, selectedRunId])

  const openStart = (id?: string) => {
    if (id) setTemplateId(id)
    setAssigneeId(members[0]?.id ?? '')
    setStartOpen(true)
  }

  const startRun = () => {
    if (!project || !selectedTemplateDef) return
    dispatch({ type: 'workflow-start', templateId: selectedTemplateDef.id, projectId: project.id, assigneeId: startAssignee })
    toast(t('workflows.started'), 'success')
    setStartOpen(false)
  }

  const toggleItem = (runId: string, itemId: string) => {
    dispatch({ type: 'checklist', runId, itemId })
    toast(t('toast.checklistUpdated'), 'default')
  }

  const doneCount = selectedRun ? selectedRun.items.filter((item) => item.done).length : 0
  const completion = selectedRun ? Math.round((doneCount / Math.max(1, selectedRun.items.length)) * 100) : 0

  if (!project) {
    return (
      <Card>
        <EmptyState icon={ListChecks} title={t('empty.noRuns')} description={t('empty.noRunsDesc')} />
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold text-mist-100">{t('workflows.title')}</h3>
          <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-mist-400">{t('workflows.description')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!fixedProjectId ? (
            <Select
              value={scopeId}
              onChange={(event) => setScopeId(event.target.value)}
              aria-label={t('workflows.selectProject')}
              className="min-w-[190px]"
            >
              {orgProjects.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </Select>
          ) : (
            <Badge tone="neutral" icon={Users}>{project.name}</Badge>
          )}
          <Button variant="primary" icon={Plus} onClick={() => openStart()}>{t('workflows.newRun')}</Button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {templates.map((template) => {
          const templateRuns = runs.filter((run) => run.templateId === template.id)
          const active = templateRuns.find((run) => run.status === 'in-progress')
          const completed = templateRuns.filter((run) => run.status === 'completed').length
          return (
            <Card key={template.id} interactive className="flex flex-col p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-200">
                    <ClipboardCheck className="size-4" strokeWidth={1.7} />
                  </span>
                  <div>
                    <h4 className="text-[13px] font-semibold leading-tight text-mist-100">{loc(template.name)}</h4>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-mist-500">
                      <CalendarClock className="size-2.5" />
                      {t(`status.cadence.${template.cadence}`)}
                    </div>
                  </div>
                </div>
                {active ? <Badge tone="blue">{t('workflows.activeRun')}</Badge> : <Badge tone="neutral">{t('workflows.completedRuns', { n: completed })}</Badge>}
              </div>
              <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-mist-400">{loc(template.description)}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                <Badge tone="neutral">{t('workflows.items', { n: template.items.length })}</Badge>
                <Badge tone="amber">{t('workflows.requiredCount', { n: template.items.filter((item) => item.required).length })}</Badge>
              </div>
              <div className="mt-auto flex items-center gap-2 pt-3">
                <Button size="sm" variant="outline" icon={Play} onClick={() => openStart(template.id)}>{t('workflows.startRun')}</Button>
                {active ? (
                  <Button size="sm" variant="ghost" onClick={() => setSelectedRunId(active.id)}>{t('common.open')}</Button>
                ) : null}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader
              title={selectedTemplate ? loc(selectedTemplate.name) : t('workflows.activeRun')}
              description={
                selectedRun
                  ? `${t('workflows.runStartedOn', { date: fmt.date(selectedRun.date) })} · ${assignee?.name ?? '—'}`
                  : t('workflows.noRunsDesc')
              }
              icon={ListChecks}
              action={
                selectedRun ? (
                  <StatusBadge status={selectedRun.status} group="run" label={t(`status.run.${selectedRun.status}`)} />
                ) : null
              }
            />
          </div>

          {!selectedRun ? (
            <EmptyState
              icon={ListChecks}
              title={t('workflows.noRuns')}
              description={t('workflows.noRunsDesc')}
              action={<Button icon={Plus} onClick={() => openStart()}>{t('workflows.startNew')}</Button>}
            />
          ) : (
            <div className="p-4">
              <div className="mb-3 flex items-center gap-3">
                <Progress value={completion} tone={selectedRun.status === 'completed' ? 'emerald' : 'cyan'} className="flex-1" />
                <span className="text-[11px] font-medium text-mist-300 tnum">{t('workflows.completedCount', { done: doneCount, total: selectedRun.items.length })}</span>
                {assignee ? <Avatar name={assignee.name} tone={assignee.tone} size="sm" /> : null}
              </div>
              <div className="space-y-1.5">
                {selectedRun.items.map((item) => {
                  const disabled = selectedRun.status === 'completed' && item.done
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleItem(selectedRun.id, item.id)}
                      aria-pressed={item.done}
                      className={cn(
                        'flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors',
                        item.done
                          ? 'border-emerald-400/25 bg-emerald-400/[0.06]'
                          : 'border-ink-600/60 bg-ink-800/30 hover:border-ink-500 hover:bg-ink-800/60',
                        disabled && 'cursor-default',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 grid size-4 shrink-0 place-items-center rounded border transition-colors',
                          item.done ? 'border-emerald-400/60 bg-emerald-400/20 text-emerald-200' : 'border-ink-500 text-transparent',
                        )}
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn('block text-[12px] leading-snug', item.done ? 'text-mist-400 line-through' : 'text-mist-200')}>
                          {loc(item.label)}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-mist-600">
                          {item.required ? <Badge tone="amber" className="px-1 py-0 text-[8.5px] uppercase">{t('workflows.requiredLabel')}</Badge> : <span>{t('workflows.optionalLabel')}</span>}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
              {selectedRun.status === 'completed' ? (
                <InfoNote tone="cyan" icon={CheckCircle2} className="mt-3">{t('workflows.runCompleted')}</InfoNote>
              ) : (
                <InfoNote tone="neutral" icon={ShieldCheck} className="mt-3">{t('workflows.gate')}</InfoNote>
              )}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('workflows.runHistory')} description={t('workflows.runsDesc')} icon={RotateCcw} />
          </div>
          <div className="max-h-[420px] divide-y divide-ink-700/60 overflow-y-auto">
            {runs.length === 0 ? (
              <EmptyState icon={RotateCcw} title={t('workflows.noRuns')} description={t('workflows.noRunsDesc')} className="py-10" />
            ) : (
              runs.map((run) => {
                const template = state.workflowTemplates.find((item) => item.id === run.templateId)
                const runDone = run.items.filter((item) => item.done).length
                const isActive = selectedRun?.id === run.id
                return (
                  <button
                    key={run.id}
                    onClick={() => setSelectedRunId(run.id)}
                    className={cn(
                      'flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors',
                      isActive ? 'bg-cyan-400/[0.06]' : 'hover:bg-ink-800/50',
                    )}
                  >
                    <span className={cn('size-1.5 shrink-0 rounded-full', run.status === 'completed' ? 'bg-emerald-400' : 'bg-cyan-300')} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] font-medium text-mist-200">{template ? loc(template.name) : run.templateId}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-mist-500">
                        <span>{fmt.date(run.date)}</span>
                        <span>·</span>
                        <span>{runDone}/{run.items.length}</span>
                      </span>
                    </span>
                    <StatusBadge status={run.status} group="run" label={t(`status.run.${run.status}`)} className="hidden sm:inline-flex" />
                  </button>
                )
              })
            )}
          </div>
          <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('workflows.verifyNote')}</div>
        </Card>
      </div>

      <InfoNote tone="amber" icon={ShieldCheck}>{t('workflows.note')}</InfoNote>

      <Modal
        open={startOpen}
        onClose={() => setStartOpen(false)}
        title={t('workflows.startNew')}
        subtitle={t('workflows.runsDesc')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setStartOpen(false)}>{t('common.cancel')}</Button>
            <Button variant="primary" icon={Play} onClick={startRun}>{t('workflows.startRun')}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label={t('workflows.selectTemplate')}>
            <Select value={selectedTemplateDef?.id ?? ''} onChange={(event) => setTemplateId(event.target.value)}>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>{loc(template.name)}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('workflows.selectProject')}>
            <Select value={project.id} disabled>
              <option value={project.id}>{project.name}</option>
            </Select>
          </Field>
          <Field label={t('workflows.selectAssignee')}>
            <Select value={startAssignee} onChange={(event) => setAssigneeId(event.target.value)}>
              {members.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </Select>
          </Field>
          {selectedTemplateDef ? (
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/50 p-3">
              <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('workflows.templateItems')}</div>
              <ul className="mt-1.5 space-y-1">
                {selectedTemplateDef.items.map((item) => (
                  <li key={item.id} className="flex items-start gap-2 text-[11.5px] text-mist-300">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-ink-400" />
                    <span className="flex-1">{loc(item.label)}</span>
                    {item.required ? <span className="text-[9px] uppercase tracking-wide text-amber-300/80">{t('workflows.requiredLabel')}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <InfoNote tone="neutral" icon={CalendarClock}>{t('workflows.date')}: {fmt.date(todayIso())} · {t('workflows.note')}</InfoNote>
        </div>
      </Modal>
    </div>
  )
}

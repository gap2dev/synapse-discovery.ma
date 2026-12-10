import { useMemo, useState } from 'react'
import {
  AlertOctagon,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardList,
  GitBranch,
  Plus,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  InfoNote,
  Input,
  Modal,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
  priorityTone,
} from '@/components/ui'
import { cn, todayIso } from '@/lib/utils'
import type { Action, Decision, Priority, Risk } from '@/data/types'

type RegisterTab = 'actions' | 'issues' | 'risks' | 'decisions'

export function RegisterBoard({ projectId }: { projectId: string }) {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [tab, setTab] = useState<RegisterTab>('actions')
  const [status, setStatus] = useState('all')
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [decisionNote, setDecisionNote] = useState('')

  const actions = state.actions.filter((a) => a.projectId === projectId)
  const issues = state.issues.filter((i) => i.projectId === projectId)
  const risks = state.risks.filter((r) => r.projectId === projectId)
  const decisions = state.decisions.filter((d) => d.projectId === projectId)
  const today = todayIso()

  const filteredActions = useMemo(
    () => actions.filter((a) => status === 'all' || a.status === status),
    [actions, status],
  )

  const selected = useMemo(() => {
    if (!selectedId) return null
    return {
      action: actions.find((a) => a.id === selectedId),
      issue: issues.find((i) => i.id === selectedId),
      risk: risks.find((r) => r.id === selectedId),
      decision: decisions.find((d) => d.id === selectedId),
    }
  }, [selectedId, actions, issues, risks, decisions])

  const tabs = [
    { id: 'actions', label: t('registers.actions'), count: actions.filter((a) => a.status !== 'done').length },
    { id: 'issues', label: t('registers.issues'), count: issues.filter((i) => i.status !== 'closed').length },
    { id: 'risks', label: t('registers.risks'), count: risks.filter((r) => r.status === 'open').length },
    { id: 'decisions', label: t('registers.decisions'), count: decisions.filter((d) => d.status === 'pending').length },
  ]

  const advanceAction = (action: Action) => {
    const next = action.status === 'done' ? 'open' : 'done'
    dispatch({ type: 'action-status', id: action.id, status: next })
    toast(t('registers.statusUpdated'), 'success')
  }

  return (
    <div className="space-y-3">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1">
          <Tabs items={tabs} value={tab} onChange={(id) => { setTab(id as RegisterTab); setStatus('all') }} className="border-0" />
          <div className="flex items-center gap-2 pb-1 pr-1">
            {tab === 'actions' ? (
              <Select value={status} onChange={(event) => setStatus(event.target.value)} aria-label={t('registers.statusFilter')} className="h-8 min-w-[120px] text-[11.5px]">
                <option value="all">{t('registers.allStatuses')}</option>
                {(['open', 'in-progress', 'blocked', 'done'] as const).map((item) => (
                  <option key={item} value={item}>{t(`status.action.${item}`)}</option>
                ))}
              </Select>
            ) : null}
            <Button size="sm" variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>{t('registers.newAction')}</Button>
          </div>
        </div>

        {tab === 'actions' ? (
          filteredActions.length === 0 ? (
            <EmptyState icon={ClipboardList} title={t('registers.noItems')} description={t('registers.noItemsDesc')} action={<Button size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>{t('registers.createAction')}</Button>} />
          ) : (
            <div className="divide-y divide-ink-700/60 border-t border-ink-600/60">
              {filteredActions.map((action) => {
                const owner = state.users.find((u) => u.id === action.ownerId)
                const overdue = action.status !== 'done' && action.dueDate < today
                return (
                  <div key={action.id} className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-ink-800/40">
                    <button
                      onClick={() => advanceAction(action)}
                      title={action.status === 'done' ? t('common.open') : t('registers.markComplete')}
                      className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-md border transition-colors',
                        action.status === 'done'
                          ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300'
                          : 'border-ink-500/70 text-mist-600 hover:border-emerald-400/50 hover:text-emerald-300',
                      )}
                    >
                      <Check className="size-3.5" />
                    </button>
                    <button className="min-w-0 flex-1 text-left" onClick={() => setSelectedId(action.id)}>
                      <div className={cn('truncate text-[12px] font-medium', action.status === 'done' ? 'text-mist-500 line-through' : 'text-mist-100')}>{loc(action.title)}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                        <span>{owner?.name}</span>
                        <span>·</span>
                        <span className={overdue ? 'text-rose-300' : ''}>{fmt.date(action.dueDate)}</span>
                        {action.linkedType ? <><span>·</span><span className="flex items-center gap-0.5"><GitBranch className="size-2.5" /> {action.linkedType}</span></> : null}
                        {action.source !== 'human' ? <Badge tone={action.source === 'ai' ? 'violet' : 'cyan'} className="px-1 text-[8.5px] uppercase">{t(`status.origin.${action.source}`)}</Badge> : null}
                      </div>
                    </button>
                    <Badge tone={priorityTone[action.priority]} className="hidden sm:inline-flex">{t(`status.priority.${action.priority}`)}</Badge>
                    <StatusBadge status={action.status} group="action" label={t(`status.action.${action.status}`)} />
                    {owner ? <Avatar name={owner.name} tone={owner.tone} size="xs" className="hidden sm:inline-flex" /> : null}
                  </div>
                )
              })}
            </div>
          )
        ) : null}

        {tab === 'issues' ? (
          issues.length === 0 ? (
            <EmptyState icon={AlertTriangle} title={t('empty.noIssues')} description={t('empty.noIssuesDesc')} />
          ) : (
            <div className="divide-y divide-ink-700/60 border-t border-ink-600/60">
              {issues.map((issue) => {
                const owner = state.users.find((u) => u.id === issue.ownerId)
                return (
                  <button key={issue.id} onClick={() => setSelectedId(issue.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-ink-800/40">
                    <span className="grid size-7 shrink-0 place-items-center rounded-md border border-rose-400/30 bg-rose-400/10 text-rose-300"><AlertOctagon className="size-3.5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-mist-100">{loc(issue.title)}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-mist-500"><span>{owner?.name}</span><span>·</span><span>{fmt.date(issue.openedAt)}</span></span>
                    </span>
                    <Badge tone={priorityTone[issue.severity]} className="hidden sm:inline-flex">{t(`status.priority.${issue.severity}`)}</Badge>
                    <StatusBadge status={issue.status} group="issue" label={t(`status.issue.${issue.status}`)} />
                  </button>
                )
              })}
            </div>
          )
        ) : null}

        {tab === 'risks' ? (
          risks.length === 0 ? (
            <EmptyState icon={ShieldAlert} title={t('empty.noRisks')} description={t('empty.noRisksDesc')} />
          ) : (
            <div className="divide-y divide-ink-700/60 border-t border-ink-600/60">
              {risks.map((risk) => {
                const owner = state.users.find((u) => u.id === risk.ownerId)
                return (
                  <button key={risk.id} onClick={() => setSelectedId(risk.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-ink-800/40">
                    <span className="grid size-7 shrink-0 place-items-center rounded-md border border-amber-400/30 bg-amber-400/10 text-amber-300"><ShieldAlert className="size-3.5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-mist-100">{loc(risk.title)}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-mist-500">
                        <span>{owner?.name}</span><span>·</span>
                        <span className="uppercase">{t('registers.probability')} {t(`status.probability.${risk.probability}`)}</span><span>·</span>
                        <span className="uppercase">{t('registers.impact')} {t(`status.impact.${risk.impact}`)}</span>
                      </span>
                    </span>
                    <StatusBadge status={risk.status} group="risk" label={t(`status.risk.${risk.status}`)} />
                  </button>
                )
              })}
            </div>
          )
        ) : null}

        {tab === 'decisions' ? (
          decisions.length === 0 ? (
            <EmptyState icon={Sparkles} title={t('empty.noDecisions')} description={t('empty.noDecisionsDesc')} />
          ) : (
            <div className="divide-y divide-ink-700/60 border-t border-ink-600/60">
              {decisions.map((decision) => {
                const requester = state.users.find((u) => u.id === decision.requestedBy)
                return (
                  <button key={decision.id} onClick={() => { setSelectedId(decision.id); setDecisionNote('') }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-ink-800/40">
                    <span className="grid size-7 shrink-0 place-items-center rounded-md border border-violet-400/30 bg-violet-400/10 text-violet-300"><Sparkles className="size-3.5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-mist-100">{loc(decision.title)}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-mist-500">
                        <span>{requester?.name}</span><span>·</span><span>{t('common.dueDate')} {fmt.date(decision.dueDate)}</span>
                      </span>
                    </span>
                    <StatusBadge status={decision.status} group="decision" label={t(`status.decision.${decision.status}`)} />
                    <ArrowUpRight className="size-3.5 text-mist-600" />
                  </button>
                )
              })}
            </div>
          )
        ) : null}
      </Card>

      <InfoNote tone="neutral" icon={GitBranch}>{t('registers.detail')} · {t('demo.illustrative')}</InfoNote>

      <ActionCreateDialog open={createOpen} onClose={() => setCreateOpen(false)} projectId={projectId} />

      {/* Action detail */}
      <Modal
        open={Boolean(selected?.action)}
        onClose={() => setSelectedId(null)}
        title={selected?.action ? loc(selected.action.title) : ''}
        subtitle={selected?.action ? `${t('common.created')} ${fmt.date(selected.action.createdAt)}` : undefined}
        footer={
          selected?.action ? (
            <>
              <Button variant="ghost" onClick={() => setSelectedId(null)}>{t('common.close')}</Button>
              <Button
                variant={selected.action.status === 'done' ? 'secondary' : 'primary'}
                icon={CheckCircle2}
                onClick={() => { advanceAction(selected.action!); setSelectedId(null) }}
              >
                {selected.action.status === 'done' ? t('common.open') : t('registers.markComplete')}
              </Button>
            </>
          ) : null
        }
      >
        {selected?.action ? <ActionDetail action={selected.action} /> : null}
      </Modal>

      {/* Issue detail */}
      <Modal open={Boolean(selected?.issue)} onClose={() => setSelectedId(null)} title={selected?.issue ? loc(selected.issue.title) : ''} footer={<Button onClick={() => setSelectedId(null)}>{t('common.close')}</Button>}>
        {selected?.issue ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge tone={priorityTone[selected.issue.severity]}>{t(`status.priority.${selected.issue.severity}`)}</Badge>
              <StatusBadge status={selected.issue.status} group="issue" label={t(`status.issue.${selected.issue.status}`)} />
              <Badge tone="neutral">{t('registers.opened')} {fmt.date(selected.issue.openedAt)}</Badge>
            </div>
            <p className="text-[12.5px] leading-relaxed text-mist-300">{loc(selected.issue.description)}</p>
            <InfoNote tone="rose" icon={AlertOctagon} title={t('registers.severity')}>{t(`status.priority.${selected.issue.severity}`)} · {t('demo.illustrative')}</InfoNote>
          </div>
        ) : null}
      </Modal>

      {/* Risk detail */}
      <Modal open={Boolean(selected?.risk)} onClose={() => setSelectedId(null)} title={selected?.risk ? loc(selected.risk.title) : ''} footer={<Button onClick={() => setSelectedId(null)}>{t('common.close')}</Button>}>
        {selected?.risk ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={selected.risk.status} group="risk" label={t(`status.risk.${selected.risk.status}`)} />
              <Badge tone="amber">{t('registers.probability')}: {t(`status.probability.${selected.risk.probability}`)}</Badge>
              <Badge tone="rose">{t('registers.impact')}: {t(`status.impact.${selected.risk.impact}`)}</Badge>
            </div>
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/50 p-3">
              <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('registers.mitigation')}</div>
              <p className="mt-1 text-[12px] leading-relaxed text-mist-300">{loc(selected.risk.mitigation)}</p>
            </div>
            <RiskMatrix risks={risks} active={selected.risk} />
          </div>
        ) : null}
      </Modal>

      {/* Decision detail */}
      <Modal
        open={Boolean(selected?.decision)}
        onClose={() => setSelectedId(null)}
        title={selected?.decision ? loc(selected.decision.title) : ''}
        subtitle={selected?.decision ? `${t('common.authority')} · ${t(`role.${selected.decision.authority}`)}` : undefined}
        size="lg"
        footer={
          selected?.decision && selected.decision.status === 'pending' ? (
            <>
              <Button
                variant="danger"
                icon={X}
                disabled={decisionNote.trim().length < 3}
                onClick={() => {
                  dispatch({ type: 'decision', id: selected.decision!.id, status: 'rejected', note: decisionNote.trim() })
                  toast(t('registers.decisionRejected'), 'warning')
                  setSelectedId(null)
                }}
              >
                {t('registers.rejectDecision')}
              </Button>
              <Button
                variant="primary"
                icon={Check}
                onClick={() => {
                  dispatch({ type: 'decision', id: selected.decision!.id, status: 'approved', note: decisionNote.trim() || t('registers.recommendation') })
                  toast(t('registers.decisionApproved'), 'success')
                  setSelectedId(null)
                }}
              >
                {t('registers.approveDecision')}
              </Button>
            </>
          ) : (
            <Button onClick={() => setSelectedId(null)}>{t('common.close')}</Button>
          )
        }
      >
        {selected?.decision ? <DecisionDetail decision={selected.decision} note={decisionNote} onNote={setDecisionNote} /> : null}
      </Modal>
    </div>
  )
}

function ActionDetail({ action }: { action: Action }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const owner = state.users.find((u) => u.id === action.ownerId)
  const creator = state.users.find((u) => u.id === action.createdBy)
  const linked = action.linkedId
    ? state.documents.find((d) => d.id === action.linkedId)
      ?? state.tasks.find((task) => task.id === action.linkedId)
      ?? state.decisions.find((d) => d.id === action.linkedId)
      ?? state.risks.find((r) => r.id === action.linkedId)
      ?? state.issues.find((i) => i.id === action.linkedId)
    : null
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <StatusBadge status={action.status} group="action" label={t(`status.action.${action.status}`)} />
        <Badge tone={priorityTone[action.priority]}>{t(`status.priority.${action.priority}`)}</Badge>
        <Badge tone={action.source === 'ai' ? 'violet' : action.source === 'automation' ? 'cyan' : 'neutral'} icon={action.source === 'ai' ? Sparkles : undefined}>
          {t(`status.origin.${action.source}`)}
        </Badge>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Detail label={t('common.owner')} value={owner?.name ?? '—'} />
        <Detail label={t('common.dueDate')} value={fmt.date(action.dueDate)} />
        <Detail label={t('registers.createdBy')} value={creator?.name ?? '—'} />
        <Detail label={t('registers.created')} value={fmt.date(action.createdAt)} />
      </div>
      <div className="rounded-lg border border-ink-600/60 bg-ink-850/50 p-3">
        <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('registers.linkedRecord')}</div>
        <div className="mt-1 text-[12px] text-mist-300">{linked && 'title' in linked ? loc(linked.title) : t('registers.noLinked')}</div>
      </div>
      {action.source === 'ai' ? <InfoNote tone="violet" icon={Sparkles}>{t('ai.reviewNote')}</InfoNote> : null}
    </div>
  )
}

function DecisionDetail({ decision, note, onNote }: { decision: Decision; note: string; onNote: (value: string) => void }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const requester = state.users.find((u) => u.id === decision.requestedBy)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <StatusBadge status={decision.status} group="decision" label={t(`status.decision.${decision.status}`)} />
        <Badge tone="neutral">{t('common.authority')}: {t(`role.${decision.authority}`)}</Badge>
        <Badge tone="neutral">{t('common.dueDate')} {fmt.date(decision.dueDate)}</Badge>
      </div>
      <div>
        <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('registers.decisionContext')}</div>
        <p className="mt-1 text-[12.5px] leading-relaxed text-mist-300">{loc(decision.context)}</p>
      </div>
      <div>
        <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('registers.decisionOptions')}</div>
        <ul className="mt-1.5 space-y-1">
          {decision.options.map((option, index) => (
            <li key={index} className="flex items-start gap-2 text-[12px] text-mist-300">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ink-400" />
              {loc(option)}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-lg border border-violet-400/25 bg-violet-400/[0.06] p-3">
        <div className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-wider text-violet-300"><Sparkles className="size-3" /> {t('registers.recommendation')}</div>
        <p className="mt-1 text-[12px] leading-relaxed text-violet-100">{loc(decision.recommendation)}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 text-[11.5px]">
        <Detail label={t('common.requestedBy')} value={requester?.name ?? '—'} />
        {decision.decidedAt ? <Detail label={t('registers.decided', { date: fmt.date(decision.decidedAt) })} value={decision.decisionNote ?? '—'} /> : null}
      </div>
      {decision.status === 'pending' ? (
        <Field label={t('approvals.comment')} hint={t('registers.commentRequired')}>
          <Textarea value={note} onChange={(event) => onNote(event.target.value)} placeholder={t('registers.commentPlaceholder')} rows={3} />
        </Field>
      ) : (
        <InfoNote tone="neutral" icon={CheckCircle2} title={t('registers.decisionOutcome')}>{decision.decisionNote}</InfoNote>
      )}
      <InfoNote tone="amber" icon={ShieldAlert}>{t('approvals.approvalNote')}</InfoNote>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink-600/60 bg-ink-850/50 p-2.5">
      <div className="text-[9px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className="mt-0.5 text-mist-300">{value}</div>
    </div>
  )
}

function RiskMatrix({ risks, active }: { risks: Risk[]; active: Risk }) {
  const { t } = useT()
  const levels = ['low', 'medium', 'high'] as const
  const cell = (probability: typeof levels[number], impact: typeof levels[number]) =>
    risks.filter((risk) => risk.probability === probability && risk.impact === impact)
  return (
    <div>
      <div className="mb-1.5 text-[9.5px] uppercase tracking-wider text-mist-600">{t('registers.riskMatrix')}</div>
      <div className="grid grid-cols-[auto_1fr_1fr_1fr] gap-1 text-[9px]">
        <div />
        {levels.map((impact) => (
          <div key={impact} className="text-center uppercase tracking-wide text-mist-500">{t(`status.impact.${impact}`)}</div>
        ))}
        {[...levels].reverse().map((probability) => (
          <div key={probability} className="contents">
            <div className="flex items-center pr-1 uppercase tracking-wide text-mist-500">{t(`status.probability.${probability}`)}</div>
            {levels.map((impact) => {
              const items = cell(probability, impact)
              const tone = probability === 'high' && impact === 'high' ? 'border-rose-400/30 bg-rose-400/10' : probability === 'low' && impact === 'low' ? 'border-emerald-400/20 bg-emerald-400/5' : 'border-ink-500/50 bg-ink-700/30'
              return (
                <div key={impact} className={cn('rounded border p-1 text-center', tone, items.some((risk) => risk.id === active.id) && 'ring-1 ring-amber-300')}>
                  {items.length ? items.length : '·'}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ActionCreateDialog({ open, onClose, projectId }: { open: boolean; onClose: () => void; projectId: string }) {
  const { state, dispatch, toast } = useApp()
  const { t, loc } = useT()
  const owners = state.users.filter((u) => u.organizationId === state.organizationId)
  const documents = state.documents.filter((d) => d.projectId === projectId)
  const [title, setTitle] = useState('')
  const [ownerId, setOwnerId] = useState(owners[0]?.id ?? '')
  const [dueDate, setDueDate] = useState(todayIso())
  const [priority, setPriority] = useState<Priority>('medium')
  const [linkedId, setLinkedId] = useState('')

  const submit = () => {
    if (!title.trim()) return
    const linked = documents.find((d) => d.id === linkedId)
    dispatch({
      type: 'action-create',
      input: {
        projectId,
        title: title.trim(),
        ownerId,
        dueDate,
        priority,
        linkedType: linked ? 'document' : undefined,
        linkedId: linked?.id,
      },
    })
    toast(t('toast.actionCreated'), 'success')
    setTitle('')
    setLinkedId('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('registers.createAction')}
      subtitle={t('registers.formHint')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" icon={Plus} disabled={!title.trim()} onClick={submit}>{t('registers.create')}</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label={t('registers.actionTitle')} required>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t('registers.actionTitlePlaceholder')} autoFocus />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('registers.actionOwner')}>
            <Select value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>{owner.name}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('registers.actionDue')}>
            <Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </Field>
          <Field label={t('registers.actionPriority')}>
            <Select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
              {(['low', 'medium', 'high', 'critical'] as Priority[]).map((item) => (
                <option key={item} value={item}>{t(`status.priority.${item}`)}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('registers.actionLinked')}>
            <Select value={linkedId} onChange={(event) => setLinkedId(event.target.value)}>
              <option value="">{t('common.none')}</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>{loc(doc.title)}</option>
              ))}
            </Select>
          </Field>
        </div>
        <InfoNote tone="neutral" icon={ClipboardList}>{t('registers.formHint')}</InfoNote>
      </div>
    </Modal>
  )
}

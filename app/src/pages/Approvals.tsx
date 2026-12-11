import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  HardHat,
  Inbox,
  ShieldCheck,
  Wallet,
  Wrench,
  X,
  XCircle,
} from 'lucide-react'
import { pendingApprovals, pendingPaymentApprovals, pendingVerifications, pendingModificationApprovals, useApp } from '@/state/AppState'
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
  StatusBadge,
  Textarea,
} from '@/components/ui'
import { FadeIn } from '@/components/Animated'
import { cn } from '@/lib/utils'
import type { ApprovalItem } from '@/data/types'

type KindFilter = 'all' | 'document' | 'decision' | 'paymentRequest' | 'verification' | 'modification'

export function ApprovalsPage() {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [filter, setFilter] = useState<KindFilter>('all')
  const [active, setActive] = useState<ApprovalItem | null>(null)
  const [comment, setComment] = useState('')
  const [confirmKind, setConfirmKind] = useState<'approve' | 'reject' | null>(null)

  const queue = useMemo(
    () => [...pendingApprovals(state), ...pendingPaymentApprovals(state), ...pendingVerifications(state), ...pendingModificationApprovals(state)],
    [state],
  )
  const filtered = filter === 'all' ? queue : queue.filter((item) => item.kind === filter)

  const recentDecisions = useMemo(
    () =>
      state.decisions
        .filter(
          (decision) =>
            decision.status !== 'pending' &&
            state.projects.some((project) => project.id === decision.projectId && project.organizationId === state.organizationId),
        )
        .sort((a, b) => (b.decidedAt ?? '').localeCompare(a.decidedAt ?? ''))
        .slice(0, 4),
    [state.decisions, state.projects, state.organizationId],
  )

  const close = () => {
    setActive(null)
    setComment('')
    setConfirmKind(null)
  }

  const recordDecision = (approve: boolean) => {
    if (!active) return
    if (!approve && comment.trim().length < 3) {
      toast(t('registers.commentRequired'), 'warning')
      return
    }
    if (active.kind === 'document') {
      dispatch({ type: 'document-status', id: active.refId, status: approve ? 'approved' : 'draft' })
      dispatch({
        type: 'notification-read',
        id: `notification-${active.refId}`,
      })
    } else if (active.kind === 'paymentRequest') {
      const paymentRequest = state.paymentRequests.find((p) => p.id === active.refId)
      if (approve && paymentRequest && paymentRequest.missingDocs.length > 0) {
        toast(t('v2.finance.missing'), 'warning')
        return
      }
      dispatch({
        type: 'payment-request-status',
        id: active.refId,
        status: approve ? 'approved' : 'rejected',
        note: comment.trim(),
        reviewerId: 'u-karim',
      })
    } else if (active.kind === 'verification') {
      dispatch({
        type: 'verification-record',
        input: {
          projectId: active.projectId,
          targetType: 'observation',
          targetId: active.refId,
          outcome: approve ? 'passed' : 'failed',
          note: comment.trim() || t('v2.field.verificationRequired'),
        },
      })
    } else if (active.kind === 'modification') {
      dispatch({
        type: 'modification-status',
        id: active.refId,
        status: approve ? 'approved' : 'rejected',
        note: comment.trim() || (approve ? 'Approved (illustrative).' : 'Rejected (illustrative).'),
        reviewedBy: 'u-nadia',
      })
    } else {
      dispatch({
        type: 'decision',
        id: active.refId,
        status: approve ? 'approved' : 'rejected',
        note: comment.trim() || t('approvals.approvedToast'),
      })
    }
    toast(approve ? t('approvals.approvedToast') : t('approvals.rejectedToast'), approve ? 'success' : 'warning')
    close()
  }

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><BadgeCheck className="size-3.5" /> {t('common.demo')} · {state.organizations.find((org) => org.id === state.organizationId)?.name}</>}
        title={t('approvals.title')}
        description={t('approvals.description')}
        actions={<Badge tone={queue.length > 0 ? 'amber' : 'emerald'} dot>{t('approvals.itemCount', { n: queue.length })}</Badge>}
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-600/60 p-4">
            <CardHeader title={t('approvals.queue')} description={t('approvals.queueDesc')} icon={Inbox} />
            <div className="flex items-center gap-1 rounded-lg border border-ink-600/70 bg-ink-850/60 p-0.5">
              {(['all', 'document', 'decision', 'paymentRequest', 'verification', 'modification'] as KindFilter[]).map((kind) => (
                <button
                  key={kind}
                  onClick={() => setFilter(kind)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                    filter === kind ? 'bg-cyan-400/15 text-cyan-100' : 'text-mist-400 hover:text-mist-200',
                  )}
                >
                  {kind === 'all'
                    ? t('approvals.filterAll')
                    : kind === 'document'
                      ? t('approvals.document')
                      : kind === 'decision'
                        ? t('approvals.decision')
                        : kind === 'paymentRequest'
                          ? t('v2.finance.requests')
                          : kind === 'verification'
                            ? t('v2.field.verify')
                            : t('v3.modifications.title')}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={queue.length === 0 ? CheckCircle2 : Inbox}
              title={queue.length === 0 ? t('approvals.empty') : t('approvals.noRecent')}
              description={t('approvals.emptyDesc')}
            />
          ) : (
            <FadeIn className="divide-y divide-ink-700/60">
              {filtered.map((item) => {
                const project = state.projects.find((p) => p.id === item.projectId)
                const requester = state.users.find((u) => u.id === item.requestedBy)
                const requesterName = requester?.name ?? state.participants.find((p) => p.id === item.requestedBy)?.name ?? '—'
                return (
                  <div key={item.id} className="flex flex-col gap-2 p-4 transition-colors hover:bg-ink-800/30 sm:flex-row sm:items-center">
                    <span className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-lg border',
                      item.kind === 'document'
                        ? 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200'
                        : item.kind === 'decision'
                          ? 'border-violet-400/25 bg-violet-400/10 text-violet-200'
                          : item.kind === 'paymentRequest'
                            ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
                            : item.kind === 'modification'
                              ? 'border-rose-400/25 bg-rose-400/10 text-rose-200'
                              : 'border-amber-400/25 bg-amber-400/10 text-amber-200',
                    )}>
                      {item.kind === 'document'
                        ? <FileText className="size-4" />
                        : item.kind === 'decision'
                          ? <ShieldCheck className="size-4" />
                          : item.kind === 'paymentRequest'
                            ? <Wallet className="size-4" />
                            : item.kind === 'modification'
                              ? <Wrench className="size-4" />
                              : <HardHat className="size-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[12.5px] font-medium text-mist-100">{loc(item.title)}</span>
                        <Badge
                          tone={item.kind === 'document' ? 'cyan' : item.kind === 'decision' ? 'violet' : item.kind === 'paymentRequest' ? 'emerald' : 'amber'}
                          className="px-1 text-[8.5px] uppercase"
                        >
                          {item.kind === 'document'
                            ? t('approvals.document')
                            : item.kind === 'decision'
                              ? t('approvals.decision')
                              : item.kind === 'paymentRequest'
                                ? t('v2.finance.requests')
                                : t('v2.field.verify')}
                        </Badge>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                        <span>{project?.name}</span>
                        <span>·</span>
                        <span>{t('approvals.requestedBy')}: {requesterName}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1"><Clock className="size-2.5" /> {t('approvals.due')} {fmt.date(item.dueDate)}</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setActive(item)
                        setComment('')
                        setConfirmKind(null)
                      }}
                    >
                      {t('approvals.review')}
                    </Button>
                  </div>
                )
              })}
            </FadeIn>
          )}
          <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('approvals.approvalNote')}</div>
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="p-4">
              <CardHeader title={t('approvals.recentlyDecided')} description={t('reports.auditNote')} icon={BadgeCheck} />
              <div className="mt-3 space-y-2">
                {recentDecisions.length === 0 ? (
                  <EmptyState icon={BadgeCheck} title={t('approvals.noRecent')} className="py-8" />
                ) : (
                  recentDecisions.map((decision) => (
                    <div key={decision.id} className="flex items-start gap-2 rounded-lg border border-ink-600/60 bg-ink-800/40 p-2.5">
                      {decision.status === 'approved'
                        ? <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-300" />
                        : <XCircle className="mt-0.5 size-3.5 shrink-0 text-rose-300" />}
                      <div className="min-w-0">
                        <div className="truncate text-[11.5px] text-mist-200">{loc(decision.title)}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[9.5px] text-mist-500">
                          <StatusBadge status={decision.status} group="decision" label={t(`status.decision.${decision.status}`)} />
                          {decision.decidedAt ? <span>{fmt.date(decision.decidedAt)}</span> : null}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>
          <InfoNote tone="violet" icon={ShieldCheck}>{t('approvals.approvalNote')}</InfoNote>
        </div>
      </div>

      <Modal
        open={active !== null}
        onClose={close}
        title={active ? loc(active.title) : ''}
        subtitle={active ? (active.kind === 'document' ? t('approvals.reviewDescription') : t('approvals.decisionDescription')) : undefined}
        size="lg"
        footer={
          active ? (
            <>
              <Button variant="ghost" onClick={close}>{t('common.cancel')}</Button>
              <Button variant="danger" icon={X} onClick={() => setConfirmKind('reject')}>{t('approvals.reject')}</Button>
              <Button variant="primary" icon={Check} onClick={() => setConfirmKind('approve')}>{t('approvals.approve')}</Button>
            </>
          ) : null
        }
      >
        {active ? <ApprovalDetail item={active} confirmKind={confirmKind} setConfirmKind={setConfirmKind} comment={comment} setComment={setComment} recordDecision={recordDecision} /> : null}
      </Modal>
    </div>
  )
}

function ApprovalDetail({
  item,
  confirmKind,
  setConfirmKind,
  comment,
  setComment,
  recordDecision,
}: {
  item: ApprovalItem
  confirmKind: 'approve' | 'reject' | null
  setConfirmKind: (kind: 'approve' | 'reject' | null) => void
  comment: string
  setComment: (value: string) => void
  recordDecision: (approve: boolean) => void
}) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const project = state.projects.find((p) => p.id === item.projectId)
  const requester = state.users.find((u) => u.id === item.requestedBy)
  const document = item.kind === 'document' ? state.documents.find((d) => d.id === item.refId) : null
  const decision = item.kind === 'decision' ? state.decisions.find((d) => d.id === item.refId) : null
  const paymentRequest = item.kind === 'paymentRequest' ? state.paymentRequests.find((p) => p.id === item.refId) : null
  const observation = item.kind === 'verification'
    ? state.fieldReports.flatMap((r) => r.observations).find((o) => o.id === item.refId)
    : null
  const requesterName = requester?.name ?? state.participants.find((p) => p.id === item.requestedBy)?.name ?? '—'

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
          <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{t('approvals.scope')}</div>
          <div className="mt-0.5 truncate text-[11.5px] font-medium text-mist-200">{project?.name}</div>
        </div>
        <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
          <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{t('approvals.requestedBy')}</div>
          <div className="mt-0.5 truncate text-[11.5px] font-medium text-mist-200">{requesterName}</div>
        </div>
        <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
          <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{t('approvals.step')}</div>
          <div className="mt-0.5 truncate text-[11.5px] font-medium text-mist-200">{loc(item.step)}</div>
        </div>
      </div>

      {document ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="cyan">{t(`docCategory.${document.category}`)}</Badge>
            <Badge tone="neutral">{document.version}</Badge>
            <Badge tone="amber">{t(`status.document.${document.status}`)}</Badge>
            <span className="text-[10px] text-mist-500">{t('documents.updated')} {fmt.date(document.updatedAt)}</span>
          </div>
          <p className="text-[12px] leading-relaxed text-mist-300">{loc(document.description)}</p>
          <div className="rounded-lg border border-dashed border-ink-500/70 bg-ink-850/40 p-4 text-center">
            <FileText className="mx-auto size-6 text-mist-500" />
            <p className="mt-1.5 text-[11.5px] text-mist-400">{loc(document.title)} · {document.size}</p>
            <p className="mt-0.5 text-[10px] text-mist-600">{t('documents.downloadNote')}</p>
          </div>
        </div>
      ) : null}

      {decision ? (
        <div className="space-y-2.5">
          <div>
            <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('approvals.context')}</div>
            <p className="mt-1 text-[12px] leading-relaxed text-mist-300">{loc(decision.context)}</p>
          </div>
          <div>
            <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('registers.recommendation')}</div>
            <p className="mt-1 text-[12px] leading-relaxed text-mist-200">{loc(decision.recommendation)}</p>
          </div>
          <div>
            <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('registers.decisionOptions')}</div>
            <ul className="mt-1 space-y-1">
              {decision.options.map((option, index) => (
                <li key={index} className="flex items-start gap-1.5 text-[11.5px] text-mist-300">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-cyan-400/60" />
                  {loc(option)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {paymentRequest ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="emerald">{t('v2.finance.requests')}</Badge>
            <Badge tone="amber">{t(`v2.paymentStatus.${paymentRequest.status}`)}</Badge>
          </div>
          <p className="text-[12px] leading-relaxed text-mist-300">{loc(item.context)}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
              <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{t('v2.finance.amount')}</div>
              <div className="mt-0.5 text-[12px] font-medium text-mist-200">{fmt.money(paymentRequest.amount)}</div>
            </div>
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
              <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{t('approvals.due')}</div>
              <div className="mt-0.5 text-[12px] font-medium text-mist-200">{fmt.date(paymentRequest.dueDate)}</div>
            </div>
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
              <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{t('v2.finance.supporting')}</div>
              <div className="mt-0.5 text-[12px] font-medium text-mist-200">{paymentRequest.supportingDocIds.length}</div>
            </div>
          </div>
          {paymentRequest.missingDocs.length ? (
            <InfoNote tone="amber" title={t('v2.finance.missing')}>
              {paymentRequest.missingDocs.map((doc) => loc(doc)).join(' · ')}
            </InfoNote>
          ) : null}
        </div>
      ) : null}

      {observation ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="amber">{t('v2.field.verify')}</Badge>
            <Badge tone="neutral">{t(`v2.observationType.${observation.type}`)}</Badge>
            <Badge tone="cyan">{t(`v2.workStatus.${observation.workStatus}`)}</Badge>
          </div>
          <p className="text-[12px] leading-relaxed text-mist-300">{loc(observation.detail)}</p>
          <InfoNote tone="amber">{t('workflows.verifyNote')}</InfoNote>
        </div>
      ) : null}

      {confirmKind ? (
        <div className={cn(
          'rounded-lg border p-3',
          confirmKind === 'approve' ? 'border-emerald-400/30 bg-emerald-400/[0.06]' : 'border-rose-400/30 bg-rose-400/[0.06]',
        )}>
          <div className="text-[12px] font-medium text-mist-100">
            {confirmKind === 'approve' ? t('approvals.confirmApprove') : t('approvals.confirmReject')}
          </div>
          <div className="mt-0.5 text-[11px] text-mist-400">
            {confirmKind === 'approve' ? t('approvals.confirmApproveDesc') : t('approvals.confirmRejectDesc')}
          </div>
          <div className="mt-2">
            <Field label={confirmKind === 'approve' ? t('approvals.approvalComment') : t('approvals.rejectReason')} hint={t('registers.formHint')}>
              <Textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder={t('approvals.commentPlaceholder')} className="min-h-16 text-[12px]" />
            </Field>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setConfirmKind(null)}>{t('common.cancel')}</Button>
            <Button
              size="sm"
              variant={confirmKind === 'approve' ? 'primary' : 'danger'}
              icon={confirmKind === 'approve' ? Check : X}
              disabled={confirmKind === 'reject' && comment.trim().length < 3}
              onClick={() => recordDecision(confirmKind === 'approve')}
            >
              {confirmKind === 'approve' ? t('approvals.approve') : t('approvals.reject')}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

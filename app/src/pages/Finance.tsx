import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { activeParticipant, projectPaymentRequests, useApp, useOrgParticipants } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  InfoNote,
  Input,
  KpiCard,
  Modal,
  SectionHeader,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
} from '@/components/ui'
import { addDaysIso, cn } from '@/lib/utils'
import type { PaymentRequest } from '@/data/types'

type FinanceTab = 'requests' | 'invoices' | 'reminders' | 'escalations'

interface NewRequestForm {
  title: string
  amount: string
  requesterId: string
  invoiceId: string
  dueDate: string
  supportingDocIds: string[]
}

export function FinancePage() {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [params] = useSearchParams()

  const queryProject = params.get('project')
  const scopedProjectId = queryProject && state.projects.some((item) => item.id === queryProject && item.organizationId === state.organizationId)
    ? queryProject
    : undefined

  const orgParticipants = useOrgParticipants()
  const orgInvoices = state.invoices.filter((item) => item.organizationId === state.organizationId)
  const formDocuments = state.documents.filter(
    (item) => item.organizationId === state.organizationId && item.projectId === (scopedProjectId ?? state.projectId),
  )

  const requests = projectPaymentRequests(state, scopedProjectId)
  const invoices = orgInvoices.filter((item) => !scopedProjectId || item.projectId === scopedProjectId)
  const reminders = state.reminders.filter(
    (item) => item.organizationId === state.organizationId && (!scopedProjectId || item.projectId === scopedProjectId),
  )
  const escalations = state.escalations.filter(
    (item) => item.organizationId === state.organizationId && (!scopedProjectId || item.projectId === scopedProjectId),
  )

  const [tab, setTab] = useState<FinanceTab>('requests')
  const [reviewing, setReviewing] = useState<PaymentRequest | null>(null)
  const [escalateMode, setEscalateMode] = useState(false)
  const [comment, setComment] = useState('')
  const [newOpen, setNewOpen] = useState(false)

  const emptyForm = (): NewRequestForm => ({
    title: '',
    amount: '',
    requesterId: orgParticipants[0]?.id ?? '',
    invoiceId: '',
    dueDate: addDaysIso(14),
    supportingDocIds: [],
  })
  const [form, setForm] = useState<NewRequestForm>(emptyForm)

  const openRequests = requests.filter((item) => ['submitted', 'in-review', 'missing-info'].includes(item.status))
  const missingDocs = requests.filter((item) => item.missingDocs.length > 0)
  const dueReminders = reminders.filter((item) => item.status === 'scheduled')
  const sentReminders = reminders.filter((item) => item.status === 'sent')
  const openEscalations = escalations.filter((item) => item.status !== 'resolved')

  // The reducer assigns the reminder id; send the freshly created scheduled reminder on the next state update.
  const pendingSend = useRef<string | null>(null)
  useEffect(() => {
    const targetId = pendingSend.current
    if (!targetId) return
    const created = state.reminders.find(
      (item) => item.targetType === 'paymentRequest' && item.targetId === targetId && item.status === 'scheduled',
    )
    if (created) {
      pendingSend.current = null
      dispatch({ type: 'reminder-send', id: created.id })
      toast(t('v2.finance.reminder'), 'success')
    }
  }, [state.reminders, dispatch, toast, t])

  const personName = (id?: string) =>
    orgParticipants.find((item) => item.id === id)?.name ??
    state.users.find((item) => item.id === id)?.name ??
    t('common.unknown')

  const projectName = (id?: string) =>
    state.projects.find((item) => item.id === id)?.name ?? t('common.unknown')

  const invoiceNumber = (id?: string) =>
    state.invoices.find((item) => item.id === id)?.number ?? t('common.none')

  const documentTitle = (id: string) => {
    const document = state.documents.find((item) => item.id === id)
    return document ? loc(document.title) : id
  }

  const reminderTargetLabel = (reminder: { targetType: string; targetId: string }) => {
    if (reminder.targetType === 'paymentRequest') {
      const request = state.paymentRequests.find((item) => item.id === reminder.targetId)
      return request ? loc(request.title) : reminder.targetId
    }
    const action = state.actions.find((item) => item.id === reminder.targetId)
    return action ? loc(action.title) : reminder.targetId
  }

  const reminderStatusLabel = (status: string) =>
    status === 'sent' ? t('common.completed') : status === 'dismissed' ? t('common.closed') : t('status.milestone.upcoming')

  const escalationStatusLabel = (status: string) =>
    status === 'acknowledged' ? t('status.issue.investigating') : status === 'resolved' ? t('status.issue.closed') : t('status.issue.open')

  const closeReview = () => {
    setReviewing(null)
    setEscalateMode(false)
    setComment('')
  }

  const openReview = (request: PaymentRequest, escalate = false) => {
    setReviewing(request)
    setEscalateMode(escalate)
    setComment('')
  }

  const recordStatus = (status: 'approved' | 'missing-info') => {
    if (!reviewing) return
    dispatch({
      type: 'payment-request-status',
      id: reviewing.id,
      status,
      note: comment.trim() || t('v2.finance.review'),
    })
    toast(t(status === 'approved' ? 'v2.finance.approve' : 'v2.finance.requestInfo'), 'success')
    closeReview()
  }

  const recordEscalation = () => {
    if (!reviewing) return
    const recipientId = state.projects.find((item) => item.id === reviewing.projectId)?.ownerId ?? activeParticipant(state).id
    dispatch({
      type: 'escalation-record',
      input: {
        projectId: reviewing.projectId,
        targetType: 'paymentRequest',
        targetId: reviewing.id,
        reason: comment.trim() || `${t('v2.finance.escalate')}: ${loc(reviewing.title)}`,
        recipientId,
        level: 2,
      },
    })
    toast(t('v2.finance.escalate'), 'warning')
    closeReview()
  }

  const sendReminder = (request: PaymentRequest) => {
    pendingSend.current = request.id
    dispatch({
      type: 'reminder-create',
      input: {
        projectId: request.projectId,
        targetType: 'paymentRequest',
        targetId: request.id,
        recipientId: request.requesterId,
        dueDate: request.dueDate,
        note: `${t('v2.finance.reminder')}: ${loc(request.title)}`,
      },
    })
  }

  const toggleDoc = (id: string) => {
    setForm((current) => ({
      ...current,
      supportingDocIds: current.supportingDocIds.includes(id)
        ? current.supportingDocIds.filter((item) => item !== id)
        : [...current.supportingDocIds, id],
    }))
  }

  const createRequest = () => {
    const targetProjectId = scopedProjectId ?? state.projectId
    const amount = Number(form.amount)
    if (!form.title.trim() || !form.requesterId || !Number.isFinite(amount) || amount <= 0) {
      toast(t('common.required'), 'warning')
      return
    }
    dispatch({
      type: 'payment-request-create',
      input: {
        projectId: targetProjectId,
        title: form.title.trim(),
        amount,
        requesterId: form.requesterId,
        invoiceId: form.invoiceId || undefined,
        dueDate: form.dueDate || addDaysIso(14),
        supportingDocIds: form.supportingDocIds,
      },
    })
    toast(t('v2.finance.submit'), 'success')
    setNewOpen(false)
    setForm(emptyForm())
  }

  const renderContent = () => {
    if (tab === 'requests') {
      if (!requests.length) {
        return <EmptyState icon={Inbox} title={t('common.noResults')} description={t('common.noResultsDesc')} />
      }
      return (
        <div className="grid gap-3 xl:grid-cols-2">
          {requests.map((request) => {
            const overdue = fmt.isOverdue(request.dueDate) && !['approved', 'recorded', 'rejected'].includes(request.status)
            return (
              <div key={request.id} className="rounded-xl border border-ink-600/60 bg-ink-850/40 p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-medium text-mist-100">{loc(request.title)}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                      <span>{t('common.requestedBy')}: {personName(request.requesterId)}</span>
                      <span>·</span>
                      <span className={cn(overdue && 'text-rose-300')}>
                        {t('common.dueDate')} {fmt.date(request.dueDate)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-[16px] font-semibold text-mist-100 tnum">{fmt.moneyCompact(request.amount)}</div>
                    <StatusBadge status={request.status} group="paymentRequest" label={t(`v2.paymentStatus.${request.status}`)} />
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Badge tone="neutral">{t('common.project')}: {projectName(request.projectId)}</Badge>
                  <Badge tone="neutral">{t('v2.finance.invoices')}: {invoiceNumber(request.invoiceId)}</Badge>
                  <Badge tone="neutral">{t('v2.finance.supporting')}: {request.supportingDocIds.length}</Badge>
                  <Badge tone="neutral">{t('v2.finance.reminders')}: {request.reminderCount}</Badge>
                  {overdue ? <Badge tone="rose">{t('common.overdue')}</Badge> : null}
                </div>
                {request.missingDocs.length > 0 ? (
                  <div className="mt-2 rounded-lg border border-amber-400/25 bg-amber-400/[0.05] p-2">
                    <div className="text-[9.5px] font-semibold uppercase tracking-wider text-amber-200/90">{t('v2.finance.missing')}</div>
                    <ul className="mt-1 space-y-0.5">
                      {request.missingDocs.map((doc, index) => (
                        <li key={index} className="flex items-center gap-1.5 text-[11px] text-mist-300">
                          <FileText className="size-3 shrink-0 text-amber-300/80" />
                          {loc(doc)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="outline" icon={FileText} onClick={() => openReview(request)}>{t('v2.finance.review')}</Button>
                  <Button size="sm" variant="ghost" icon={Clock} onClick={() => sendReminder(request)}>{t('v2.finance.reminder')}</Button>
                  <Button size="sm" variant="ghost" icon={ShieldAlert} onClick={() => openReview(request, true)}>{t('v2.finance.escalate')}</Button>
                </div>
              </div>
            )
          })}
        </div>
      )
    }

    if (tab === 'invoices') {
      if (!invoices.length) {
        return <EmptyState icon={Receipt} title={t('common.noResults')} description={t('common.noResultsDesc')} />
      }
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead className="border-b border-ink-600/60 text-[10px] uppercase tracking-wider text-mist-500">
              <tr>
                <th className="px-3 py-2">{t('v2.finance.invoices')}</th>
                <th className="px-3 py-2">{t('common.name')}</th>
                <th className="px-3 py-2">{t('v2.finance.amount')}</th>
                <th className="px-3 py-2">{t('common.date')}</th>
                <th className="px-3 py-2">{t('common.dueDate')}</th>
                <th className="px-3 py-2">{t('common.documents')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/60">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-ink-800/30">
                  <td className="px-3 py-2.5 font-medium text-mist-100">{invoice.number}</td>
                  <td className="px-3 py-2.5 text-mist-300">{invoice.vendor}</td>
                  <td className="px-3 py-2.5 text-mist-100 tnum">{fmt.money(invoice.amount)}</td>
                  <td className="px-3 py-2.5 text-mist-400">{fmt.date(invoice.invoiceDate)}</td>
                  <td className={cn('px-3 py-2.5', fmt.isOverdue(invoice.dueDate) && 'text-rose-300')}>{fmt.date(invoice.dueDate)}</td>
                  <td className="px-3 py-2.5 text-mist-400">
                    {invoice.documentIds.length ? invoice.documentIds.map(documentTitle).join(' · ') : t('common.none')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }

    if (tab === 'reminders') {
      if (!reminders.length) {
        return <EmptyState icon={Clock} title={t('common.noResults')} description={t('common.noResultsDesc')} />
      }
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead className="border-b border-ink-600/60 text-[10px] uppercase tracking-wider text-mist-500">
              <tr>
                <th className="px-3 py-2">{t('common.details')}</th>
                <th className="px-3 py-2">{t('common.user')}</th>
                <th className="px-3 py-2">{t('common.dueDate')}</th>
                <th className="px-3 py-2">{t('common.status')}</th>
                <th className="px-3 py-2 text-right">{t('common.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/60">
              {reminders.map((reminder) => (
                <tr key={reminder.id} className="hover:bg-ink-800/30">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-mist-100">{reminderTargetLabel(reminder)}</div>
                    <div className="text-[10px] text-mist-500">{loc(reminder.note)}</div>
                  </td>
                  <td className="px-3 py-2.5 text-mist-300">{personName(reminder.recipientId)}</td>
                  <td className={cn('px-3 py-2.5', fmt.isOverdue(reminder.dueDate) && reminder.status === 'scheduled' && 'text-rose-300')}>
                    {fmt.date(reminder.dueDate)}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={reminder.status} group="reminder" label={reminderStatusLabel(reminder.status)} />
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {reminder.status === 'scheduled' ? (
                      <Button size="sm" variant="outline" icon={Clock} onClick={() => dispatch({ type: 'reminder-send', id: reminder.id })}>
                        {t('v2.finance.reminder')}
                      </Button>
                    ) : (
                      <span className="text-[10px] text-mist-600">{projectName(reminder.projectId)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }

    if (!escalations.length) {
      return <EmptyState icon={ShieldAlert} title={t('common.noResults')} description={t('common.noResultsDesc')} />
    }
    return (
      <div className="relative space-y-3 border-l border-ink-600/60 pl-4">
        {escalations.map((escalation) => (
          <div key={escalation.id} className="relative">
            <span className="absolute -left-[21px] top-3 size-2.5 rounded-full border-2 border-ink-900 bg-rose-400" />
            <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={escalation.level === 1 ? 'amber' : escalation.level === 2 ? 'rose' : 'violet'}>
                  {`${t('v2.finance.escalate')} ${escalation.level}`}
                </Badge>
                <Badge tone="neutral">{escalationStatusLabel(escalation.status)}</Badge>
                <span className="text-[10px] text-mist-500">{fmt.dateTime(escalation.at)}</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-mist-200">{loc(escalation.reason)}</p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 text-[10px] text-mist-500">
                <span>{projectName(escalation.projectId)}</span>
                <span>{t('common.requestedBy')}: {personName(escalation.actorId)}</span>
                <span>{t('common.user')}: {personName(escalation.recipientId)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Receipt className="size-3.5" /> {t('v2.label')} · {t('common.illustrativeData')}</>}
        title={t('v2.finance.title')}
        description={t('v2.finance.description')}
        actions={
          <>
            <Badge tone="amber" dot>{t('v2.simulated')}</Badge>
            <Badge tone="violet" icon={ShieldCheck}>{t('common.simulatedData')}</Badge>
            <Button variant="primary" icon={Plus} onClick={() => { setForm(emptyForm()); setNewOpen(true) }}>
              {t('v2.finance.newRequest')}
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={t('v2.finance.requests')}
          value={openRequests.length}
          meta={t('common.count', { n: requests.length })}
          icon={Inbox}
          tone="cyan"
        />
        <KpiCard
          label={t('v2.finance.missing')}
          value={missingDocs.length}
          meta={t('v2.finance.supporting')}
          icon={FileText}
          tone="amber"
        />
        <KpiCard
          label={t('v2.finance.reminders')}
          value={dueReminders.length}
          meta={`${sentReminders.length} ${t('common.completed')}`}
          icon={Clock}
          tone="violet"
        />
        <KpiCard
          label={t('v2.finance.escalations')}
          value={openEscalations.length}
          meta={t('common.open')}
          icon={ShieldAlert}
          tone="rose"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <InfoNote tone="amber" icon={ShieldCheck}>{t('v2.simulated')}</InfoNote>
        <InfoNote tone="neutral" icon={ShieldAlert}>{t('v2.finance.noTransfer')}</InfoNote>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-ink-600/70 px-4 pt-1">
          <Tabs
            items={[
              { id: 'requests', label: t('v2.finance.requests'), count: requests.length },
              { id: 'invoices', label: t('v2.finance.invoices'), count: invoices.length },
              { id: 'reminders', label: t('v2.finance.reminders'), count: reminders.length },
              { id: 'escalations', label: t('v2.finance.escalations'), count: escalations.length },
            ]}
            value={tab}
            onChange={(id) => setTab(id as FinanceTab)}
          />
        </div>
        <div className="p-4">
          <CardHeader
            title={t(`v2.finance.${tab}`)}
            description={t('financials.notice')}
            icon={tab === 'requests' ? Inbox : tab === 'invoices' ? Receipt : tab === 'reminders' ? Clock : ShieldAlert}
            className="mb-3"
          />
          {renderContent()}
        </div>
      </Card>

      <Modal
        open={reviewing !== null}
        onClose={closeReview}
        title={reviewing ? loc(reviewing.title) : ''}
        subtitle={t('v2.finance.review')}
        size="lg"
        footer={
          reviewing ? (
            escalateMode ? (
              <>
                <Button variant="ghost" onClick={closeReview}>{t('common.cancel')}</Button>
                <Button variant="danger" icon={ShieldAlert} onClick={recordEscalation}>{t('v2.finance.escalate')}</Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={closeReview}>{t('common.cancel')}</Button>
                <Button variant="secondary" icon={FileText} onClick={() => recordStatus('missing-info')}>{t('v2.finance.requestInfo')}</Button>
                {reviewing.missingDocs.length === 0 ? <Button variant="primary" icon={CheckCircle2} onClick={() => recordStatus('approved')}>{t('v2.finance.approve')}</Button> : null}
              </>
            )
          ) : null
        }
      >
        {reviewing ? (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <Meta label={t('v2.finance.amount')} value={fmt.money(reviewing.amount)} />
              <Meta label={t('common.requestedBy')} value={personName(reviewing.requesterId)} />
              <Meta label={t('common.dueDate')} value={fmt.date(reviewing.dueDate)} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge status={reviewing.status} group="paymentRequest" label={t(`v2.paymentStatus.${reviewing.status}`)} />
              <Badge tone="neutral">{t('v2.finance.invoices')}: {invoiceNumber(reviewing.invoiceId)}</Badge>
              <Badge tone="neutral">{t('v2.finance.supporting')}: {reviewing.supportingDocIds.length}</Badge>
              <Badge tone="neutral">{t('v2.finance.reminders')}: {reviewing.reminderCount}</Badge>
            </div>
            {reviewing.missingDocs.length ? (
              <div className="rounded-lg border border-amber-400/25 bg-amber-400/[0.05] p-2.5">
                <div className="text-[9.5px] font-semibold uppercase tracking-wider text-amber-200/90">{t('v2.finance.missing')}</div>
                <ul className="mt-1 space-y-0.5">
                  {reviewing.missingDocs.map((doc, index) => (
                    <li key={index} className="text-[11.5px] text-mist-300">{loc(doc)}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <Field label={escalateMode ? t('v2.finance.escalate') : t('approvals.comment')} hint={t('v2.finance.noTransfer')}>
              <Textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder={t('approvals.commentPlaceholder')}
                className="min-h-20 text-[12px]"
              />
            </Field>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={t('v2.finance.newRequest')}
        subtitle={t('v2.simulated')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setNewOpen(false)}>{t('common.cancel')}</Button>
            <Button variant="primary" icon={Plus} onClick={createRequest}>{t('v2.finance.submit')}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label={t('common.description')} required>
            <Input
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder={t('v2.finance.newRequest')}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('v2.finance.amount')} required>
              <Input
                type="number"
                min={0}
                value={form.amount}
                onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
              />
            </Field>
            <Field label={t('common.dueDate')} required>
              <Input
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('common.requestedBy')} required>
              <Select value={form.requesterId} onChange={(event) => setForm((current) => ({ ...current, requesterId: event.target.value }))}>
                {orgParticipants.map((participant) => (
                  <option key={participant.id} value={participant.id}>{participant.name}</option>
                ))}
              </Select>
            </Field>
            <Field label={t('v2.finance.invoices')}>
              <Select value={form.invoiceId} onChange={(event) => setForm((current) => ({ ...current, invoiceId: event.target.value }))}>
                <option value="">{t('common.none')}</option>
                {orgInvoices.map((invoice) => (
                  <option key={invoice.id} value={invoice.id}>{invoice.number}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div>
            <div className="mb-1.5 text-[11.5px] font-medium uppercase tracking-wider text-mist-400">{t('v2.finance.supporting')}</div>
            <div className="space-y-1.5 rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
              {formDocuments.length === 0 ? (
                <p className="text-[11px] text-mist-500">{t('common.noResults')}</p>
              ) : (
                formDocuments.map((document) => (
                  <label key={document.id} className="flex items-start gap-2 text-[11.5px] text-mist-300">
                    <input
                      type="checkbox"
                      className="mt-0.5 accent-cyan-400"
                      checked={form.supportingDocIds.includes(document.id)}
                      onChange={() => toggleDoc(document.id)}
                    />
                    <span className="min-w-0">{loc(document.title)}</span>
                  </label>
                ))
              )}
            </div>
          </div>
          <InfoNote tone="neutral" icon={ShieldCheck}>{t('v2.finance.noTransfer')}</InfoNote>
        </div>
      </Modal>
    </div>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
      <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className="mt-0.5 text-[11.5px] font-medium text-mist-100">{value}</div>
    </div>
  )
}

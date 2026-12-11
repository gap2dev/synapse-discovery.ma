import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  Building2,
  Camera,
  ClipboardList,
  FileText,
  FolderOpen,
  Inbox,
  Layers3,
  MapPin,
  Receipt,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  Wallet,
} from 'lucide-react'
import { activeParticipant, useApp, useOrgParticipants } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Avatar,
  Badge,
  Card,
  CardHeader,
  EmptyState,
  Field,
  InfoNote,
  SectionHeader,
  Select,
  statusTone,
} from '@/components/ui'
import type { Tone } from '@/components/ui'
import type { SiteVisit } from '@/data/types'

interface Row {
  id: string
  title: string
  meta?: string
  badge?: string
  badgeTone?: Tone
}

function RowList({ rows, empty, icon: Icon = Inbox }: { rows: Row[]; empty: string; icon?: LucideIcon }) {
  const { t } = useT()
  if (rows.length === 0) {
    return <EmptyState icon={Icon} title={empty} description={t('common.noResultsDesc')} className="py-8" />
  }
  return (
    <div className="divide-y divide-ink-700/60">
      {rows.map((row) => (
        <div key={row.id} className="flex items-start justify-between gap-3 py-2">
          <div className="min-w-0">
            <div className="truncate text-[11.5px] font-medium text-mist-100">{row.title}</div>
            {row.meta ? <div className="mt-0.5 text-[10px] leading-relaxed text-mist-500">{row.meta}</div> : null}
          </div>
          {row.badge ? (
            <Badge tone={row.badgeTone ?? statusTone[row.badge] ?? 'neutral'} className="shrink-0 px-1.5 text-[9px]">
              {row.badge}
            </Badge>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function PanelCard({
  title,
  icon: Icon,
  count,
  children,
}: {
  title: string
  icon: LucideIcon
  count?: number
  children: ReactNode
}) {
  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-ink-600/60 px-4 py-3">
        <CardHeader title={title} icon={Icon} />
        {typeof count === 'number' ? <Badge tone="neutral">{count}</Badge> : null}
      </div>
      <div className="flex-1 p-3">{children}</div>
    </Card>
  )
}

export function ParticipantsPage() {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const orgParticipants = useOrgParticipants()
  const participant = activeParticipant(state)
  const orgName = state.organizations.find((o) => o.id === state.organizationId)?.name ?? ''

  const orgMembership = state.orgMemberships.find((m) => m.userId === participant.userId)
  const department = state.departments.find((d) => d.id === participant.departmentId)
  const memberships = state.projectMemberships.filter((m) => m.participantId === participant.id)

  const projectIds = participant.projectIds
  const inScope = (id: string) => projectIds.includes(id)
  const projectName = (id: string) => state.projects.find((p) => p.id === id)?.name ?? t('common.unknown')

  const visitStatus = (status: SiteVisit['status']) =>
    status === 'planned'
      ? t('status.financial.planned')
      : status === 'in-progress'
        ? t('status.task.in-progress')
        : t('status.milestone.done')

  const switchParticipant = (id: string) => {
    const next = state.participants.find((p) => p.id === id)
    dispatch({ type: 'participant', id })
    if (next) toast(`${t('v2.participants.switch')}: ${next.name}`)
  }

  const identityIds = [participant.userId, participant.id].filter((id): id is string => Boolean(id))
  const stakeholderIds = [participant.id, participant.stakeholderId].filter((id): id is string => Boolean(id))

  const taskRows: Row[] = state.tasks
    .filter((task) => inScope(task.projectId) && identityIds.includes(task.ownerId))
    .map((task) => ({
      id: task.id,
      title: loc(task.title),
      meta: `${projectName(task.projectId)} · ${t('common.dueDate')}: ${fmt.date(task.dueDate)}`,
      badge: t(`status.task.${task.status}`),
    }))

  const actionRows: Row[] = state.actions
    .filter(
      (action) =>
        inScope(action.projectId) &&
        (identityIds.includes(action.ownerId) ||
          (action.stakeholderId !== undefined && stakeholderIds.includes(action.stakeholderId))),
    )
    .map((action) => ({
      id: action.id,
      title: loc(action.title),
      meta: `${projectName(action.projectId)} · ${t('common.dueDate')}: ${fmt.date(action.dueDate)}`,
      badge: t(`status.action.${action.status}`),
    }))
  const myWorkRows = [...taskRows, ...actionRows]

  const myReportRows: Row[] = state.fieldReports
    .filter((report) => inScope(report.projectId) && report.submittedBy === participant.id)
    .map((report) => ({
      id: report.id,
      title: loc(report.title),
      meta: `${projectName(report.projectId)} · ${fmt.date(report.reportDate)}`,
      badge: t(`v2.fieldReportStatus.${report.status}`),
    }))

  const myDocumentRows: Row[] = state.documents
    .filter((document) => inScope(document.projectId))
    .map((document) => ({
      id: document.id,
      title: loc(document.title),
      meta: `${projectName(document.projectId)} · ${t(`docCategory.${document.category}`)} · ${document.version}`,
      badge: t(`status.document.${document.status}`),
    }))

  const myPaymentRows: Row[] = state.paymentRequests
    .filter((request) => inScope(request.projectId) && request.requesterId === participant.id)
    .map((request) => ({
      id: request.id,
      title: loc(request.title),
      meta: `${fmt.money(request.amount)} · ${t('common.dueDate')}: ${fmt.date(request.dueDate)}`,
      badge: t(`v2.paymentStatus.${request.status}`),
    }))

  const visitRows: Row[] = state.siteVisits
    .filter((visit) => inScope(visit.projectId) && visit.participantId === participant.id)
    .map((visit) => ({
      id: visit.id,
      title: loc(visit.location),
      meta: `${fmt.date(visit.date)} · ${loc(visit.purpose)}`,
      badge: visitStatus(visit.status),
    }))

  const verificationRows: Row[] = state.fieldReports
    .filter((report) => inScope(report.projectId))
    .flatMap((report) => report.observations)
    .filter((obs) => obs.workStatus === 'incomplete' && obs.responsibleId === participant.id)
    .map((obs) => ({
      id: obs.id,
      title: loc(obs.title),
      meta: obs.dueDate ? `${t('v2.field.dueDate')}: ${fmt.date(obs.dueDate)}` : undefined,
      badge: t(`v2.workStatus.${obs.workStatus}`),
    }))

  const evidenceRows: Row[] = state.evidence
    .filter((item) => inScope(item.projectId) && item.submittedBy === participant.id)
    .map((item) => ({
      id: item.id,
      title: loc(item.title),
      meta: `${item.fileName} · ${fmt.dateTime(item.capturedAt)}`,
      badge: item.verified ? t('v2.field.pass') : t('v2.field.verificationRequired'),
      badgeTone: item.verified ? 'emerald' : 'amber',
    }))

  const invoiceRows: Row[] = state.invoices
    .filter(
      (invoice) =>
        inScope(invoice.projectId) &&
        (invoice.vendorId === participant.id ||
          (invoice.vendorId !== undefined && stakeholderIds.includes(invoice.vendorId))),
    )
    .map((invoice) => ({
      id: invoice.id,
      title: `${invoice.number} · ${invoice.vendor}`,
      meta: `${fmt.money(invoice.amount)} · ${t('common.dueDate')}: ${fmt.date(invoice.dueDate)}`,
      badge: t('v2.finance.invoices'),
    }))

  const decisionRows: Row[] = state.decisions
    .filter((decision) => inScope(decision.projectId))
    .map((decision) => ({
      id: decision.id,
      title: loc(decision.title),
      meta: `${projectName(decision.projectId)} · ${t('common.dueDate')}: ${fmt.date(decision.dueDate)}`,
      badge: t(`status.decision.${decision.status}`),
    }))

  const projectReportRows: Row[] = state.fieldReports
    .filter((report) => inScope(report.projectId))
    .map((report) => ({
      id: report.id,
      title: loc(report.title),
      meta: `${projectName(report.projectId)} · ${fmt.date(report.reportDate)}`,
      badge: t(`v2.fieldReportStatus.${report.status}`),
    }))

  const departmentMemberRows: Row[] = department
    ? state.participants
        .filter((p) => department.participantIds.includes(p.id))
        .map((p) => ({
          id: p.id,
          title: p.name,
          meta: loc(p.role),
          badge: t(`v2.participantType.${p.type}`),
        }))
    : []

  const isFieldAgent = participant.type === 'fieldAgent'
  const isVendor = ['contractor', 'subcontractor', 'supplier'].includes(participant.type)
  const isClientOwner = ['client', 'owner'].includes(participant.type)
  const isStaff = participant.type === 'synapseStaff' || Boolean(participant.departmentId)

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Sparkles className="size-3.5" /> {t('v2.label')} · {orgName}</>}
        title={t('v2.participants.title')}
        description={t('v2.participants.description')}
        actions={<Badge tone="violet" icon={UserRound}>{participant.name}</Badge>}
      />

      <InfoNote tone="amber" icon={UserRound}>{t('v2.participants.note')}</InfoNote>

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label={t('v2.participants.switch')} className="flex-1">
            <Select value={participant.id} onChange={(event) => switchParticipant(event.target.value)}>
              {orgParticipants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {t(`v2.participantType.${p.type}`)}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex items-center gap-2 pb-0.5">
            <Avatar name={participant.name} tone={participant.tone} size="sm" />
            <Badge tone="cyan">{t(`v2.participantType.${participant.type}`)}</Badge>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <Avatar name={participant.name} tone={participant.tone} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[16px] font-semibold leading-tight text-mist-100">{participant.name}</h3>
              <Badge tone="cyan">{t(`v2.participantType.${participant.type}`)}</Badge>
            </div>
            <p className="mt-1 text-[12.5px] text-mist-300">{loc(participant.role)}</p>
            <p className="mt-0.5 text-[11px] text-mist-500">{participant.company} · {participant.email}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {participant.projectIds.map((id) => (
                <Badge key={id} tone="neutral" icon={Building2}>{projectName(id)}</Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 border-t border-ink-600/60 pt-3 sm:grid-cols-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('v2.participants.department')}</div>
            <div className="mt-0.5 text-[12px] font-medium text-mist-100">
              {department ? loc(department.name) : t('common.none')}
            </div>
            {department ? <p className="mt-0.5 text-[10.5px] leading-relaxed text-mist-500">{loc(department.focus)}</p> : null}
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('v2.participants.effective')}</div>
            <div className="mt-0.5 text-[12px] font-medium text-mist-100">
              {orgMembership ? loc(orgMembership.scope) : t('common.none')}
            </div>
            {orgMembership ? (
              <Badge tone={orgMembership.status === 'active' ? 'emerald' : 'amber'} className="mt-1 px-1.5 text-[9px]">
                {orgMembership.status === 'active' ? t('common.active') : t('organization.statusInvited')}
              </Badge>
            ) : null}
          </div>
        </div>

        {memberships.length > 0 ? (
          <div className="mt-3 border-t border-ink-600/60 pt-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('v2.participants.membership')}</div>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {memberships.map((membership) => (
                <div key={membership.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 px-2.5 py-2">
                  <div className="text-[11.5px] font-medium text-mist-100">
                    {projectName(membership.projectId)} · {loc(membership.role)}
                  </div>
                  <div className="mt-0.5 text-[10px] leading-relaxed text-mist-500">{loc(membership.scope)}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Card>

      <InfoNote tone="violet" icon={Sparkles}>{t('v2.simulated')}</InfoNote>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <PanelCard title={t('v2.participants.myTasks')} icon={ClipboardList} count={myWorkRows.length}>
          <RowList rows={myWorkRows} empty={t('common.noResults')} icon={ClipboardList} />
        </PanelCard>
        <PanelCard title={t('v2.participants.myReports')} icon={FileText} count={myReportRows.length}>
          <RowList rows={myReportRows} empty={t('common.noResults')} icon={FileText} />
        </PanelCard>
        <PanelCard title={t('v2.participants.myDocuments')} icon={FolderOpen} count={myDocumentRows.length}>
          <RowList rows={myDocumentRows} empty={t('common.noResults')} icon={FolderOpen} />
        </PanelCard>
        <PanelCard title={t('v2.participants.myPayments')} icon={Wallet} count={myPaymentRows.length}>
          <RowList rows={myPaymentRows} empty={t('common.noResults')} icon={Wallet} />
        </PanelCard>

        {isFieldAgent ? (
          <>
            <PanelCard title={t('v2.field.myVisits')} icon={MapPin} count={visitRows.length}>
              <RowList rows={visitRows} empty={t('common.noResults')} icon={MapPin} />
            </PanelCard>
            <PanelCard title={t('v2.field.verificationRequired')} icon={ShieldCheck} count={verificationRows.length}>
              <RowList rows={verificationRows} empty={t('common.noResults')} icon={ShieldCheck} />
            </PanelCard>
          </>
        ) : null}

        {isVendor ? (
          <>
            <PanelCard title={t('v2.field.evidence')} icon={Camera} count={evidenceRows.length}>
              <RowList rows={evidenceRows} empty={t('common.noResults')} icon={Camera} />
            </PanelCard>
            <PanelCard title={t('v2.finance.invoices')} icon={Receipt} count={invoiceRows.length}>
              <RowList rows={invoiceRows} empty={t('common.noResults')} icon={Receipt} />
            </PanelCard>
          </>
        ) : null}

        {isClientOwner ? (
          <>
            <PanelCard title={t('common.decisions')} icon={BadgeCheck} count={decisionRows.length}>
              <RowList rows={decisionRows} empty={t('common.noResults')} icon={BadgeCheck} />
            </PanelCard>
            <PanelCard title={t('v2.participants.myReports')} icon={FileText} count={projectReportRows.length}>
              <RowList rows={projectReportRows} empty={t('common.noResults')} icon={FileText} />
            </PanelCard>
          </>
        ) : null}

        {isStaff ? (
          <>
            <PanelCard title={t('v2.participants.department')} icon={Layers3}>
              <div className="space-y-1.5 py-1">
                <div className="text-[12px] font-medium text-mist-100">
                  {department ? loc(department.name) : t('common.none')}
                </div>
                <p className="text-[11px] leading-relaxed text-mist-400">
                  {department ? loc(department.focus) : t('common.noResultsDesc')}
                </p>
              </div>
            </PanelCard>
            <PanelCard title={t('common.members')} icon={UsersRound} count={departmentMemberRows.length}>
              <RowList rows={departmentMemberRows} empty={t('common.noResults')} icon={UsersRound} />
            </PanelCard>
          </>
        ) : null}

        <PanelCard title={t('v3.objectives.title')} icon={ShieldCheck} count={state.objectives.filter((o) => o.organizationId === state.organizationId && o.responsibleIds.includes(participant.id) && inScope(o.projectId)).length}>
          <RowList
            rows={state.objectives.filter((o) => o.organizationId === state.organizationId && o.responsibleIds.includes(participant.id) && inScope(o.projectId)).map((o) => ({
              id: o.id,
              title: loc(o.title),
              meta: `${projectName(o.projectId)} · ${t('v3.objectives.progress')}: ${o.progress}% · ${fmt.date(o.targetDate)}`,
              badge: t(`v3.objectiveStatus.${o.status}` as never),
              badgeTone: o.status === 'completed' ? 'emerald' : o.status === 'delayed' ? 'rose' : o.status === 'in-progress' ? 'cyan' : 'neutral',
            }))}
            empty={t('v3.objectives.none')}
            icon={ShieldCheck}
          />
        </PanelCard>

        <PanelCard title={t('v3.modifications.title')} icon={FileText} count={state.workModifications.filter((m) => m.organizationId === state.organizationId && m.affectedParticipantId === participant.id && inScope(m.projectId) && !['requested','under-review','rejected'].includes(m.status)).length}>
          <RowList
            rows={state.workModifications.filter((m) => m.organizationId === state.organizationId && m.affectedParticipantId === participant.id && inScope(m.projectId) && !['requested','under-review','rejected'].includes(m.status)).map((m) => ({
              id: m.id,
              title: loc(m.title),
              meta: `${projectName(m.projectId)} · ${loc(m.location)} · ${fmt.date(m.deadline)}`,
              badge: t(`v3.modificationStatus.${m.status}` as never),
              badgeTone: m.status === 'verified' || m.status === 'completed' ? 'emerald' : 'cyan',
            }))}
            empty={t('v3.modifications.none')}
            icon={FileText}
          />
        </PanelCard>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  Camera,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  Wrench,
} from 'lucide-react'
import {
  activeParticipant,
  projectFieldReports,
  useApp,
  useOrgParticipants,
  useOrgProjects,
  verifiedTargets,
} from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  IconButton,
  InfoNote,
  Input,
  KpiCard,
  Modal,
  SectionHeader,
  Select,
  StatusBadge,
  Textarea,
} from '@/components/ui'
import { addDaysIso, cn, uid } from '@/lib/utils'
import type { FieldReport, ObservationType, SiteVisit } from '@/data/types'

type WorkStatus = FieldReport['observations'][number]['workStatus']
type Observation = FieldReport['observations'][number]

interface DraftObservation {
  key: string
  type: ObservationType
  title: string
  detail: string
  workStatus: WorkStatus
  responsibleId: string
  dueDate: string
}

const OBSERVATION_TYPES: ObservationType[] = [
  'work-completed', 'unfinished-work', 'problem', 'delay', 'commitment', 'follow-up',
]
const WORK_STATUSES: WorkStatus[] = ['complete', 'incomplete', 'not-applicable']
const THUMB_COLORS = ['#22D3EE', '#a78bfa', '#34d399', '#fb923c', '#60a5fa', '#f472b6']

const emptyDraft = (): DraftObservation => ({
  key: uid('obs'),
  type: 'work-completed',
  title: '',
  detail: '',
  workStatus: 'complete',
  responsibleId: '',
  dueDate: '',
})

export function FieldWorkspacePage() {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt, lang } = useT()
  const [params, setParams] = useSearchParams()

  const orgProjects = useOrgProjects()
  const orgParticipants = useOrgParticipants()
  const active = activeParticipant(state)
  const linkedUser = state.users.find((u) => u.id === active.userId)
  const privileged =
    active.type === 'owner' || linkedUser?.role === 'reviewer' || linkedUser?.role === 'auditor'

  const allowedProjects = useMemo(
    () => (privileged ? orgProjects : orgProjects.filter((p) => active.projectIds.includes(p.id))),
    [orgProjects, privileged, active.projectIds],
  )

  const [projectId, setProjectId] = useState<string>(() => {
    const fromQuery = params.get('project')
    if (fromQuery && allowedProjects.some((p) => p.id === fromQuery)) return fromQuery
    if (allowedProjects.some((p) => p.id === state.projectId)) return state.projectId
    return allowedProjects[0]?.id ?? ''
  })

  useEffect(() => {
    const fromQuery = params.get('project')
    if (fromQuery && allowedProjects.some((p) => p.id === fromQuery)) {
      setProjectId((current) => (current === fromQuery ? current : fromQuery))
    } else if (!allowedProjects.some((p) => p.id === projectId) && allowedProjects[0]) {
      setProjectId(allowedProjects[0].id)
    }
  }, [params, allowedProjects, projectId])

  const changeProject = (id: string) => {
    setProjectId(id)
    const next = new URLSearchParams(params)
    next.set('project', id)
    setParams(next, { replace: true })
  }

  const project = state.projects.find((p) => p.id === projectId)
  const orgName = state.organizations.find((o) => o.id === state.organizationId)?.name ?? ''
  const reports = projectFieldReports(state, projectId)
  const visits = state.siteVisits.filter((v) => v.projectId === projectId)
  const observations = reports.flatMap((r) => r.observations)
  const assignedVisits = visits.filter((v) => v.participantId === active.id)
  const incomplete = observations.filter((o) => o.workStatus === 'incomplete')
  const passed = verifiedTargets(state)
  const pending = incomplete.filter((o) => !passed.has(`observation:${o.id}`))
  const evidenceItems = state.evidence.filter((e) => e.projectId === projectId)

  const sortedVisits = [...visits].sort((a, b) => {
    const aMine = a.participantId === active.id ? 1 : 0
    const bMine = b.participantId === active.id ? 1 : 0
    return bMine - aMine || b.date.localeCompare(a.date)
  })

  const visitStatusLabel = (status: SiteVisit['status']) =>
    status === 'planned'
      ? t('status.financial.planned')
      : status === 'in-progress'
        ? t('status.task.in-progress')
        : t('status.milestone.done')

  const sortedReports = [...reports].sort((a, b) => b.reportDate.localeCompare(a.reportDate))

  const participantOf = (id?: string) => state.participants.find((p) => p.id === id)
  const responsibleName = (obs: Observation) =>
    obs.responsibleLabel
      ? loc(obs.responsibleLabel)
      : participantOf(obs.responsibleId)?.name ?? t('common.unknown')
  const issueOwner = (obs: Observation) => participantOf(obs.responsibleId)?.userId ?? 'u-youssef'
  const actionOwner = (obs: Observation) =>
    participantOf(obs.responsibleId)?.userId ?? project?.ownerId ?? 'u-youssef'

  /* Report submission form state */
  const [reportVisit, setReportVisit] = useState<SiteVisit | null>(null)
  const [reportTitle, setReportTitle] = useState('')
  const [reportSummary, setReportSummary] = useState('')
  const [drafts, setDrafts] = useState<DraftObservation[]>([])
  const [openReportId, setOpenReportId] = useState<string | null>(null)

  /* Contextual modals launched from a report observation */
  const [evidenceTarget, setEvidenceTarget] = useState<{ reportId: string; observationId?: string } | null>(null)
  const [evidenceTitle, setEvidenceTitle] = useState('')
  const [evidenceFile, setEvidenceFile] = useState('')
  const [evidenceNote, setEvidenceNote] = useState('')
  const [verifyTarget, setVerifyTarget] = useState<{ targetType: 'observation'; targetId: string } | null>(null)
  const [verifyOutcome, setVerifyOutcome] = useState<'passed' | 'failed'>('passed')
  const [verifyNote, setVerifyNote] = useState('')

  const openReportForm = (visit: SiteVisit) => {
    setReportVisit(visit)
    setReportTitle('')
    setReportSummary('')
    setDrafts([emptyDraft()])
  }

  const updateDraft = (key: string, patch: Partial<DraftObservation>) =>
    setDrafts((current) => current.map((d) => (d.key === key ? { ...d, ...patch } : d)))

  const submitReport = () => {
    if (!reportTitle.trim() || drafts.length === 0 || drafts.some((d) => !d.title.trim())) {
      toast(`${t('v2.field.observations')} · ${t('common.required')}`, 'warning')
      return
    }
    dispatch({
      type: 'field-report-create',
      input: {
        projectId,
        visitId: reportVisit?.id,
        title: reportTitle.trim(),
        summary: reportSummary.trim(),
        observations: drafts.map((d) => ({
          type: d.type,
          title: d.title.trim(),
          detail: d.detail.trim(),
          workStatus: d.workStatus,
          responsibleId: d.responsibleId || undefined,
          dueDate: d.dueDate || undefined,
        })),
      },
    })
    toast(t('v2.field.submitted'), 'success')
    setReportVisit(null)
  }

  const submitEvidence = () => {
    if (!evidenceTarget || !evidenceTitle.trim() || !evidenceFile.trim()) {
      toast(t('common.required'), 'warning')
      return
    }
    dispatch({
      type: 'evidence-submit',
      input: {
        projectId,
        reportId: evidenceTarget.reportId,
        observationId: evidenceTarget.observationId,
        title: evidenceTitle.trim(),
        fileName: evidenceFile.trim(),
        note: evidenceNote.trim(),
      },
    })
    toast(t('common.saved'), 'success')
    setEvidenceTarget(null)
    setEvidenceTitle('')
    setEvidenceFile('')
    setEvidenceNote('')
  }

  const submitVerification = () => {
    if (!verifyTarget) return
    dispatch({
      type: 'verification-record',
      input: {
        projectId,
        targetType: verifyTarget.targetType,
        targetId: verifyTarget.targetId,
        outcome: verifyOutcome,
        note: verifyNote.trim(),
      },
    })
    toast(t('common.saved'), 'success')
    setVerifyTarget(null)
    setVerifyNote('')
  }

  const openReport = reports.find((r) => r.id === openReportId)

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Sparkles className="size-3.5" /> {t('v2.label')} · {orgName}</>}
        title={t('v2.field.title')}
        description={t('v2.field.description')}
        actions={<Badge tone="amber" dot>{t('common.illustrativeData')}</Badge>}
      />

      <InfoNote tone="violet" icon={Sparkles}>{t('v2.simulated')}</InfoNote>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <Field label={t('common.selectProject')}>
            <Select value={projectId} onChange={(event) => changeProject(event.target.value)}>
              {allowedProjects.length === 0 ? <option value="">{t('common.noResults')}</option> : null}
              {allowedProjects.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · {loc(p.location)}</option>
              ))}
            </Select>
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="cyan" icon={MapPin}>{loc(active.role)}</Badge>
            {project ? <Badge tone="neutral">{project.code}</Badge> : null}
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard label={t('v2.field.myVisits')} value={assignedVisits.length} icon={CalendarDays} tone="cyan"
          meta={t('v2.field.myVisits')} />
        <KpiCard label={t('v2.field.recentReports')} value={reports.length} icon={FileText} tone="blue" />
        <KpiCard label={`${t('v2.workStatus.incomplete')} · ${t('v2.field.observations')}`} value={incomplete.length} icon={ClipboardList} tone="amber" />
        <KpiCard label={t('v2.field.verificationRequired')} value={pending.length} icon={ShieldCheck} tone="rose" />
        <KpiCard label={t('v2.field.evidence')} value={evidenceItems.length} icon={Camera} tone="violet" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('v2.field.myVisits')} description={t('v2.field.description')} icon={MapPin} />
          </div>
          {sortedVisits.length === 0 ? (
            <EmptyState icon={MapPin} title={t('v2.field.noVisits')} description={t('common.noResultsDesc')} />
          ) : (
            <div className="divide-y divide-ink-700/60">
              {sortedVisits.map((visit) => {
                const hasReport = Boolean(visit.reportId) || reports.some((r) => r.visitId === visit.id)
                const mine = visit.participantId === active.id
                const owner = participantOf(visit.participantId)
                return (
                  <div key={visit.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                    <span className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-lg border',
                      mine ? 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200' : 'border-ink-500/70 bg-ink-700/40 text-mist-400',
                    )}>
                      <MapPin className="size-4" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[12.5px] font-medium text-mist-100">{loc(visit.location)}</span>
                        {mine ? <Badge tone="cyan" className="px-1 text-[9px] uppercase">{t('common.active')}</Badge> : null}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                        <span className="inline-flex items-center gap-1"><CalendarDays className="size-2.5" /> {fmt.date(visit.date)}</span>
                        <span>·</span>
                        <span className="truncate">{loc(visit.purpose)}</span>
                      </div>
                      <div className="mt-1 text-[10px] text-mist-600">{owner?.name ?? t('common.unknown')}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={visit.status} group="siteVisit" label={visitStatusLabel(visit.status)} />
                      <Button
                        size="sm"
                        variant={hasReport ? 'ghost' : 'primary'}
                        icon={hasReport ? CheckCircle2 : Plus}
                        disabled={hasReport}
                        onClick={() => openReportForm(visit)}
                      >
                        {hasReport ? t('v2.field.submitted') : t('v2.field.submitReport')}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('v2.field.recentReports')} description={t('v2.field.description')} icon={FileText} />
          </div>
          {sortedReports.length === 0 ? (
            <EmptyState icon={FileText} title={t('v2.field.noReports')} description={t('common.noResultsDesc')} />
          ) : (
            <div className="divide-y divide-ink-700/60">
              {sortedReports.map((report) => {
                const submitter = participantOf(report.submittedBy)
                return (
                  <div key={report.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-violet-400/25 bg-violet-400/10 text-violet-200">
                      <FileText className="size-4" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium text-mist-100">{loc(report.title)}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                        <span>{fmt.date(report.reportDate)}</span>
                        <span>·</span>
                        <span>{submitter?.name ?? t('common.unknown')}</span>
                        <span>·</span>
                        <span>{t('v2.field.observations')}: {report.observations.length}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        status={report.status}
                        group="fieldReport"
                        label={t(`v2.fieldReportStatus.${report.status}`)}
                      />
                      <Button size="sm" variant="outline" icon={FileText} onClick={() => setOpenReportId(report.id)}>
                        {t('v2.field.openReport')}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('v2.field.verificationRequired')} description={t('v2.workStatus.incomplete')} icon={AlertTriangle} />
          </div>
          {pending.length === 0 ? (
            <EmptyState icon={ShieldCheck} title={t('common.noResults')} description={t('common.noResultsDesc')} />
          ) : (
            <div className="divide-y divide-ink-700/60">
              {pending.map((obs) => {
                const report = reports.find((r) => r.observations.some((o) => o.id === obs.id))
                return (
                  <div key={obs.id} className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-rose-400/25 bg-rose-400/10 text-rose-200">
                      <AlertTriangle className="size-3.5" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12px] font-medium text-mist-100">{loc(obs.title)}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                        <span className="truncate">{report ? loc(report.title) : ''}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1"><UserRound className="size-2.5" /> {responsibleName(obs)}</span>
                        {obs.dueDate ? <><span>·</span><span>{fmt.date(obs.dueDate)}</span></> : null}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={ShieldCheck}
                      onClick={() => { setVerifyTarget({ targetType: 'observation', targetId: obs.id }); setVerifyOutcome('passed'); setVerifyNote('') }}
                    >
                      {t('v2.field.verify')}
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('v2.field.evidence')} description={t('v2.simulated')} icon={Camera} />
          </div>
          {evidenceItems.length === 0 ? (
            <EmptyState icon={Camera} title={t('common.noResults')} description={t('common.noResultsDesc')} />
          ) : (
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              {evidenceItems.map((item, index) => {
                const color = THUMB_COLORS[index % THUMB_COLORS.length]
                return (
                  <div key={item.id} className="overflow-hidden rounded-lg border border-ink-600/60 bg-ink-850/40">
                    <div
                      className="relative flex h-24 items-end justify-start p-2"
                      style={{ backgroundImage: `linear-gradient(135deg, ${color}99, ${color}18)` }}
                    >
                      <span className={cn(
                        'inline-flex items-center gap-1 rounded border border-ink-950/40 bg-ink-950/45 px-1.5 py-0.5 text-[9px] font-medium text-mist-100 backdrop-blur-sm',
                      )}>
                        <Camera className="size-2.5" /> {t('v2.field.photo')}
                      </span>
                      {item.verified ? (
                        <CheckCircle2 className="absolute right-2 top-2 size-4 text-emerald-200" strokeWidth={2} />
                      ) : null}
                    </div>
                    <div className="space-y-1.5 p-2.5">
                      <div className="truncate text-[11.5px] font-medium text-mist-100">{loc(item.title)}</div>
                      <div className="truncate text-[9.5px] text-mist-500">{item.fileName}</div>
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-[9px] text-mist-600">{fmt.dateTime(item.capturedAt)}</span>
                        <Badge tone={item.verified ? 'emerald' : 'amber'} className="px-1 text-[9px]">
                          {item.verified ? t('v2.field.pass') : t('v2.field.verificationRequired')}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Submit daily report */}
      <Modal
        open={reportVisit !== null}
        onClose={() => setReportVisit(null)}
        title={t('v2.field.submitReport')}
        subtitle={reportVisit ? `${loc(reportVisit.location)} · ${fmt.date(reportVisit.date)}` : undefined}
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setReportVisit(null)}>{t('common.cancel')}</Button>
            <Button variant="primary" icon={CheckCircle2} onClick={submitReport}>{t('v2.field.submitReport')}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <InfoNote tone="cyan">{t('v2.simulated')}</InfoNote>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('v2.field.observationTitle')} required>
              <Input value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} placeholder={t('v2.field.observationTitle')} />
            </Field>
            <Field label={t('common.description')}>
              <Input value={reportSummary} onChange={(e) => setReportSummary(e.target.value)} placeholder={t('common.summary')} />
            </Field>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[11.5px] font-medium uppercase tracking-wider text-mist-400">
                {t('v2.field.observations')} ({drafts.length})
              </div>
              <Button size="sm" variant="outline" icon={Plus} onClick={() => setDrafts((current) => [...current, emptyDraft()])}>
                {t('v2.field.addObservation')}
              </Button>
            </div>

            {drafts.length === 0 ? (
              <EmptyState icon={ClipboardList} title={t('v2.field.addObservation')} className="py-8" />
            ) : null}

            {drafts.map((draft, index) => (
              <div key={draft.key} className="space-y-3 rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300/90">
                    {t('v2.field.observations')} {index + 1}
                  </span>
                  <IconButton
                    icon={Trash2}
                    label={t('common.clear')}
                    className="size-7"
                    onClick={() => setDrafts((current) => current.filter((d) => d.key !== draft.key))}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={t('v2.field.type')}>
                    <Select value={draft.type} onChange={(e) => updateDraft(draft.key, { type: e.target.value as ObservationType })}>
                      {OBSERVATION_TYPES.map((type) => (
                        <option key={type} value={type}>{t(`v2.observationType.${type}`)}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('v2.field.workStatus')}>
                    <Select value={draft.workStatus} onChange={(e) => updateDraft(draft.key, { workStatus: e.target.value as WorkStatus })}>
                      {WORK_STATUSES.map((status) => (
                        <option key={status} value={status}>{t(`v2.workStatus.${status}`)}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('v2.field.observationTitle')} required>
                    <Input value={draft.title} onChange={(e) => updateDraft(draft.key, { title: e.target.value })} />
                  </Field>
                  <Field label={t('v2.field.responsible')}>
                    <Select value={draft.responsibleId} onChange={(e) => updateDraft(draft.key, { responsibleId: e.target.value })}>
                      <option value="">{t('common.none')}</option>
                      {orgParticipants.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('v2.field.dueDate')}>
                    <Input type="date" value={draft.dueDate} onChange={(e) => updateDraft(draft.key, { dueDate: e.target.value })} />
                  </Field>
                  <Field label={t('v2.field.detail')} className="sm:col-span-2">
                    <Textarea value={draft.detail} onChange={(e) => updateDraft(draft.key, { detail: e.target.value })} className="min-h-16" />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* Report detail */}
      <Modal
        open={openReport !== undefined}
        onClose={() => setOpenReportId(null)}
        title={openReport ? loc(openReport.title) : ''}
        subtitle={openReport ? `${fmt.date(openReport.reportDate)} · ${loc(activeParticipant(state).role)}` : undefined}
        size="xl"
        footer={<Button variant="ghost" onClick={() => setOpenReportId(null)}>{t('common.close')}</Button>}
      >
        {openReport ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={openReport.status} group="fieldReport" label={t(`v2.fieldReportStatus.${openReport.status}`)} />
              <Badge tone="neutral">{t('v2.field.observations')}: {openReport.observations.length}</Badge>
            </div>

            <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('common.summary')}</div>
              <p className="mt-1 text-[12px] leading-relaxed text-mist-300">{loc(openReport.summary)}</p>
            </div>

            {openReport.aiSummary ? (
              <div className="rounded-lg border border-violet-400/25 bg-violet-400/[0.06] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-violet-200">
                  <Sparkles className="size-3" /> {t('v2.field.analysisReady')}
                </div>
                <p className="text-[12px] leading-relaxed text-violet-100/85">{loc(openReport.aiSummary)}</p>
                <p className="mt-1 text-[10px] text-violet-200/70">{t('v2.field.review')}</p>
              </div>
            ) : null}

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-mist-400">{t('v2.field.observations')}</div>
              {openReport.observations.length === 0 ? (
                <EmptyState icon={ClipboardList} title={t('common.noResults')} className="py-8" />
              ) : (
                openReport.observations.map((obs, index) => (
                  <div key={obs.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-medium text-mist-100">
                          {index + 1}. {loc(obs.title)}
                        </div>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-mist-400">{loc(obs.detail)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="blue">{t(`v2.observationType.${obs.type}`)}</Badge>
                        <Badge tone={obs.workStatus === 'complete' ? 'emerald' : obs.workStatus === 'incomplete' ? 'amber' : 'slate'}>
                          {t(`v2.workStatus.${obs.workStatus}`)}
                        </Badge>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-mist-500">
                      <span className="inline-flex items-center gap-1"><UserRound className="size-2.5" /> {responsibleName(obs)}</span>
                      {obs.dueDate ? <><span>·</span><span>{t('v2.field.dueDate')}: {fmt.date(obs.dueDate)}</span></> : null}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1"><Camera className="size-2.5" /> {obs.evidenceIds.length}</span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Sparkles}
                        onClick={() => {
                          dispatch({ type: 'field-report-status', id: openReport.id, status: 'ai-analysed' })
                          toast(t('v2.field.analysisReady'))
                        }}
                      >
                        {t('v2.field.analyse')}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        icon={AlertTriangle}
                        onClick={() => {
                          dispatch({
                            type: 'issue-create',
                            input: {
                              projectId,
                              title: loc(obs.title),
                              description: loc(obs.detail),
                              severity: 'high',
                              ownerId: issueOwner(obs),
                            },
                          })
                          toast(t('v2.field.createIssue'), 'success')
                        }}
                      >
                        {t('v2.field.createIssue')}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        icon={ClipboardList}
                        onClick={() => {
                          dispatch({
                            type: 'action-create',
                            input: {
                              projectId,
                              title: loc(obs.title),
                              ownerId: actionOwner(obs),
                              dueDate: obs.dueDate ?? addDaysIso(7),
                              priority: 'high',
                              source: 'human',
                            },
                          })
                          toast(t('v2.field.createAction'), 'success')
                        }}
                      >
                        {t('v2.field.createAction')}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Camera}
                        onClick={() => {
                          setEvidenceTarget({ reportId: openReport.id, observationId: obs.id })
                          setEvidenceTitle('')
                          setEvidenceFile('')
                          setEvidenceNote('')
                        }}
                      >
                        {t('v2.field.attach')}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        icon={ShieldCheck}
                        onClick={() => {
                          setVerifyTarget({ targetType: 'observation', targetId: obs.id })
                          setVerifyOutcome('passed')
                          setVerifyNote('')
                        }}
                      >
                        {t('v2.field.verify')}
                      </Button>
                      {obs.type === 'problem' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          icon={Wrench}
                          onClick={() => {
                            dispatch({
                              type: 'modification-create',
                              input: {
                                projectId,
                                type: 'instruction-change',
                                title: loc(obs.title),
                                affectedParticipantId: obs.responsibleId ?? active.id,
                                location: loc(openReport.title),
                                originalInstruction: loc(obs.detail),
                                newInstruction: (lang === 'fr' ? 'À préciser — instruction mise à jour requise.' : 'To be specified — updated instruction required.'),
                                reason: loc(obs.title),
                                priority: 'medium',
                                requestDate: new Date().toISOString().slice(0,10),
                                deadline: addDaysIso(7),
                              },
                            })
                            toast(lang === 'fr' ? 'Demande de modification créée (démo) — approbation requise.' : 'Modification request created (demo) — approval required.', 'success')
                          }}
                        >
                          {t('v3.modifications.request')}
                        </Button>
                      ) : null}
                    </div>
                    {passed.has(`observation:${obs.id}`) ? (
                      <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-300">
                        <CheckCircle2 className="size-3" /> {t('v2.field.pass')}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Attach evidence */}
      <Modal
        open={evidenceTarget !== null}
        onClose={() => setEvidenceTarget(null)}
        title={t('v2.field.attach')}
        subtitle={t('v2.simulated')}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEvidenceTarget(null)}>{t('common.cancel')}</Button>
            <Button variant="primary" icon={Camera} onClick={submitEvidence}>{t('common.save')}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <InfoNote tone="cyan">{t('v2.simulated')}</InfoNote>
          <Field label={t('v2.field.observationTitle')} required>
            <Input value={evidenceTitle} onChange={(e) => setEvidenceTitle(e.target.value)} />
          </Field>
          <Field label={t('v2.field.fileName')} required>
            <Input value={evidenceFile} onChange={(e) => setEvidenceFile(e.target.value)} placeholder={t('v2.field.fileName')} />
          </Field>
          <Field label={t('v2.field.detail')}>
            <Textarea value={evidenceNote} onChange={(e) => setEvidenceNote(e.target.value)} className="min-h-16" />
          </Field>
        </div>
      </Modal>

      {/* Verify work */}
      <Modal
        open={verifyTarget !== null}
        onClose={() => setVerifyTarget(null)}
        title={t('v2.field.verify')}
        subtitle={t('v2.simulated')}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setVerifyTarget(null)}>{t('common.cancel')}</Button>
            <Button variant="primary" icon={ShieldCheck} onClick={submitVerification}>{t('common.save')}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <InfoNote tone="cyan">{t('v2.simulated')}</InfoNote>
          <Field label={t('common.status')}>
            <Select value={verifyOutcome} onChange={(e) => setVerifyOutcome(e.target.value as 'passed' | 'failed')}>
              <option value="passed">{t('v2.field.pass')}</option>
              <option value="failed">{t('v2.field.fail')}</option>
            </Select>
          </Field>
          <Field label={t('v2.field.detail')}>
            <Textarea value={verifyNote} onChange={(e) => setVerifyNote(e.target.value)} className="min-h-16" />
          </Field>
        </div>
      </Modal>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { AlertTriangle, CalendarClock, FileEdit, Plus, Wrench } from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import { Badge, Button, Card, CardHeader, EmptyState, InfoNote, Input, Modal, Select, Textarea } from '@/components/ui'
import type { ModificationStatus, ModificationType, WorkModification } from '@/data/types'

const statuses: ModificationStatus[] = ['requested', 'under-review', 'approved', 'rejected', 'assigned', 'in-progress', 'completed', 'verified']
const types: ModificationType[] = ['instruction-change', 'additional-work']

function statusTone(status: ModificationStatus) {
  if (status === 'verified' || status === 'completed') return 'emerald' as const
  if (status === 'approved' || status === 'assigned' || status === 'in-progress') return 'cyan' as const
  if (status === 'rejected') return 'rose' as const
  if (status === 'requested' || status === 'under-review') return 'amber' as const
  return 'neutral' as const
}

export function ModificationsPanel({ projectId }: { projectId: string }) {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt, lang } = useT()
  const [statusFilter, setStatusFilter] = useState<'all' | ModificationStatus>('all')
  const [typeFilter, setTypeFilter] = useState<'all' | ModificationType>('all')
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState<WorkModification | null>(null)
  const [form, setForm] = useState({
    type: 'instruction-change' as ModificationType,
    title: '', affectedParticipantId: '', location: '', originalInstruction: '', newInstruction: '',
    reason: '', priority: 'medium' as 'low' | 'medium' | 'high', requestDate: new Date().toISOString().slice(0, 10),
    deadline: '', supportingDocIds: [] as string[],
    estAdditionalCost: '', estTimeImpactDays: '', budgetImpact: '', deadlineImpactDays: '',
  })
  const [formError, setFormError] = useState('')

  const mods = useMemo(
    () => state.workModifications.filter((m) => m.organizationId === state.organizationId && m.projectId === projectId),
    [state.workModifications, state.organizationId, projectId],
  )
  const filtered = mods.filter((m) => (statusFilter === 'all' || m.status === statusFilter) && (typeFilter === 'all' || m.type === typeFilter))

  const reset = () => { setForm({ type: 'instruction-change', title: '', affectedParticipantId: state.participants.find((p) => p.projectIds.includes(projectId))?.id ?? '', location: '', originalInstruction: '', newInstruction: '', reason: '', priority: 'medium', requestDate: new Date().toISOString().slice(0, 10), deadline: '', supportingDocIds: [], estAdditionalCost: '', estTimeImpactDays: '', budgetImpact: '', deadlineImpactDays: '' }); setFormError('') }

  const submit = () => {
    if (!form.title.trim()) { setFormError(lang === 'fr' ? 'Le titre est requis.' : 'Title is required.'); return }
    if (!form.affectedParticipantId) { setFormError(lang === 'fr' ? 'Le participant concerné est requis.' : 'Affected participant is required.'); return }
    if (!form.deadline) { setFormError(lang === 'fr' ? 'L’échéance est requise.' : 'Deadline is required.'); return }
    if (form.requestDate && form.deadline < form.requestDate) { setFormError(lang === 'fr' ? 'L’échéance doit être après la date de demande.' : 'Deadline must be on or after request date.'); return }
    const isAdditional = form.type === 'additional-work'
    dispatch({
      type: 'modification-create',
      input: {
        projectId, type: form.type, title: form.title.trim(), affectedParticipantId: form.affectedParticipantId,
        location: form.location.trim() || '—', originalInstruction: form.originalInstruction.trim() || '—',
        newInstruction: form.newInstruction.trim() || '—', reason: form.reason.trim() || '—',
        priority: form.priority, requestDate: form.requestDate || new Date().toISOString().slice(0,10), deadline: form.deadline,
        supportingDocIds: form.supportingDocIds,
        impact: isAdditional ? {
          estAdditionalCost: form.estAdditionalCost ? Number(form.estAdditionalCost) : undefined,
          estTimeImpactDays: form.estTimeImpactDays ? Number(form.estTimeImpactDays) : undefined,
          budgetImpact: form.budgetImpact ? Number(form.budgetImpact) : undefined,
          deadlineImpactDays: form.deadlineImpactDays ? Number(form.deadlineImpactDays) : undefined,
          approvalDecision: 'Illustrative estimate — no real cost or schedule impact.',
        } : undefined,
      },
    })
    setOpen(false); reset(); toast(lang === 'fr' ? 'Modification demandée (démo).' : 'Modification requested (demo).', 'success')
  }

  const toggleDoc = (id: string) => setForm((f) => ({ ...f, supportingDocIds: f.supportingDocIds.includes(id) ? f.supportingDocIds.filter((x) => x !== id) : [...f.supportingDocIds, id] }))

  return (
    <div className="space-y-4">
      <InfoNote tone="amber" icon={AlertTriangle}>
        {t('v3.modifications.traceable')} {t('v3.modifications.additionalWorkNote')}
      </InfoNote>

      <Card>
        <CardHeader
          icon={Wrench}
          title={t('v3.modifications.title')}
          description={lang === 'fr' ? 'Demandes de changement, approbation, affectation et vérification.' : 'Request changes, route for approval, assign, and verify completion.'}
          action={<Button size="sm" variant="primary" icon={Plus} onClick={() => { reset(); setOpen(true) }}>{t('v3.modifications.new')}</Button>}
        />
        <div className="flex flex-wrap gap-2 px-4 pb-3">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="w-48">
            <option value="all">{t('common.all')}</option>
            {statuses.map((s) => <option key={s} value={s}>{t(`v3.modificationStatus.${s}` as never)}</option>)}
          </Select>
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as any)} className="w-56">
            <option value="all">{t('common.all')}</option>
            {types.map((s) => <option key={s} value={s}>{t(`v3.modificationType.${s}` as never)}</option>)}
          </Select>
        </div>
        <div className="space-y-2 p-4 pt-0">
          {filtered.length === 0 ? <EmptyState icon={FileEdit} title={t('v3.modifications.none')} /> : filtered.map((m) => {
            const participant = state.participants.find((p) => p.id === m.affectedParticipantId)
            return (
              <div key={m.id} className="rounded-xl border border-ink-600/70 bg-ink-800/30 p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-medium text-mist-100">{loc(m.title)}</span>
                      <Badge tone={statusTone(m.status)}>{t(`v3.modificationStatus.${m.status}` as never)}</Badge>
                      <Badge tone={m.type === 'additional-work' ? 'violet' : 'neutral'}>{t(`v3.modificationType.${m.type}` as never)}</Badge>
                      <Badge tone={m.priority === 'high' ? 'amber' : 'neutral'}>{m.priority}</Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-[10.5px] text-mist-500">
                      <span>{t('v3.modifications.affected')}: {participant?.name ?? '—'}</span>
                      <span>{loc(m.location)}</span>
                      <span className="inline-flex items-center gap-1"><CalendarClock className="size-3" />{fmt.date(m.requestDate)} → {fmt.date(m.deadline)}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(m.status === 'requested' || m.status === 'under-review') ? <Badge tone="amber">{t('v3.modifications.seeApprovals')}</Badge> : null}
                    {m.status === 'approved' ? <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'modification-assign', id: m.id })}>{t('v3.modifications.assign')}</Button> : null}
                    {m.status === 'assigned' ? <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'modification-status', id: m.id, status: 'in-progress' })}>{t('v3.modifications.start')}</Button> : null}
                    {m.status === 'in-progress' ? <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'modification-complete', id: m.id })}>{t('v3.modifications.complete')}</Button> : null}
                    {m.status === 'completed' ? <Button size="sm" variant="primary" onClick={() => dispatch({ type: 'modification-verify', id: m.id })}>{t('v3.modifications.verify')}</Button> : null}
                    <Button size="sm" variant="ghost" onClick={() => setDetail(m)}>{t('v3.objectives.details')}</Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={t('v3.modifications.createTitle')} size="lg">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[11px] text-mist-400">{t('v3.modifications.type')}
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ModificationType })}>
              {types.map((s) => <option key={s} value={s}>{t(`v3.modificationType.${s}` as never)}</option>)}
            </Select>
          </label>
          <label className="text-[11px] text-mist-400">{t('v3.modifications.affected')}
            <Select value={form.affectedParticipantId} onChange={(e) => setForm({ ...form, affectedParticipantId: e.target.value })}>
              <option value="">—</option>
              {state.participants.filter((p) => p.organizationId === state.organizationId).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.company})</option>)}
            </Select>
          </label>
          <label className="sm:col-span-2 text-[11px] text-mist-400">{lang === 'fr' ? 'Titre' : 'Title'}<Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className="sm:col-span-2 text-[11px] text-mist-400">{t('v3.modifications.location')}<Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
          <label className="text-[11px] text-mist-400">{t('v3.modifications.original')}<Textarea rows={3} value={form.originalInstruction} onChange={(e) => setForm({ ...form, originalInstruction: e.target.value })} /></label>
          <label className="text-[11px] text-mist-400">{t('v3.modifications.requested')}<Textarea rows={3} value={form.newInstruction} onChange={(e) => setForm({ ...form, newInstruction: e.target.value })} /></label>
          <label className="sm:col-span-2 text-[11px] text-mist-400">{t('v3.modifications.reason')}<Textarea rows={2} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></label>
          <label className="text-[11px] text-mist-400">{t('v3.modifications.requestDate')}<Input type="date" value={form.requestDate} onChange={(e) => setForm({ ...form, requestDate: e.target.value })} /></label>
          <label className="text-[11px] text-mist-400">{t('v3.modifications.deadline')}<Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></label>
          <label className="text-[11px] text-mist-400">{lang === 'fr' ? 'Priorité' : 'Priority'}
            <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as any })}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </Select>
          </label>
          <div className="text-[11px] text-mist-400">
            <div className="mb-1">{lang === 'fr' ? 'Documents de support' : 'Supporting documents'}</div>
            <div className="max-h-28 space-y-1 overflow-auto rounded-md border border-ink-600 p-2">
              {state.documents.filter((d) => d.projectId === projectId).map((d) => (
                <label key={d.id} className="flex items-center gap-2 text-[10.5px] text-mist-300">
                  <input type="checkbox" checked={form.supportingDocIds.includes(d.id)} onChange={() => toggleDoc(d.id)} />
                  <span className="truncate">{loc(d.title)}</span>
                </label>
              ))}
              {state.documents.filter((d) => d.projectId === projectId).length === 0 ? <div className="text-mist-600">—</div> : null}
            </div>
          </div>

          {form.type === 'additional-work' ? (
            <div className="sm:col-span-2 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3">
              <div className="mb-2 text-[10.5px] font-medium text-amber-200">{t('v3.modifications.impact')}</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-[11px] text-mist-400">{t('v3.modifications.estCost')}<Input type="number" value={form.estAdditionalCost} onChange={(e) => setForm({ ...form, estAdditionalCost: e.target.value })} /></label>
                <label className="text-[11px] text-mist-400">{t('v3.modifications.estTime')}<Input type="number" value={form.estTimeImpactDays} onChange={(e) => setForm({ ...form, estTimeImpactDays: e.target.value })} /></label>
                <label className="text-[11px] text-mist-400">{t('v3.modifications.budgetImpact')}<Input type="number" value={form.budgetImpact} onChange={(e) => setForm({ ...form, budgetImpact: e.target.value })} /></label>
                <label className="text-[11px] text-mist-400">{t('v3.modifications.deadlineImpact')}<Input type="number" value={form.deadlineImpactDays} onChange={(e) => setForm({ ...form, deadlineImpactDays: e.target.value })} /></label>
              </div>
              <div className="mt-2 text-[10px] text-mist-500">{t('v3.modifications.additionalWorkNote')}</div>
            </div>
          ) : null}
        </div>
        {formError ? <div className="mt-3 rounded-md border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-[11px] text-rose-200">{formError}</div> : null}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>{t('common.cancel')}</Button>
          <Button variant="primary" onClick={submit}>{t('v3.objectives.save')}</Button>
        </div>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? loc(detail.title) : ''} size="lg">
        {detail ? (
          <div className="space-y-3 text-[12px] text-mist-300">
            <div className="flex flex-wrap gap-2">
              <Badge tone={statusTone(detail.status)}>{t(`v3.modificationStatus.${detail.status}` as never)}</Badge>
              <Badge tone={detail.type === 'additional-work' ? 'violet' : 'neutral'}>{t(`v3.modificationType.${detail.type}` as never)}</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><div className="text-[10px] uppercase tracking-wider text-mist-600">{t('v3.modifications.affected')}</div><div>{state.participants.find((p) => p.id === detail.affectedParticipantId)?.name ?? '—'}</div></div>
              <div><div className="text-[10px] uppercase tracking-wider text-mist-600">{t('v3.modifications.location')}</div><div>{loc(detail.location)}</div></div>
              <div><div className="text-[10px] uppercase tracking-wider text-mist-600">{t('v3.modifications.original')}</div><div className="text-mist-400">{loc(detail.originalInstruction)}</div></div>
              <div><div className="text-[10px] uppercase tracking-wider text-mist-600">{t('v3.modifications.requested')}</div><div className="text-mist-400">{loc(detail.newInstruction)}</div></div>
            </div>
            <div><div className="text-[10px] uppercase tracking-wider text-mist-600">{t('v3.modifications.reason')}</div><div className="text-mist-400">{loc(detail.reason)}</div></div>
            {detail.impact ? (
              <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3">
                <div className="text-[10px] uppercase tracking-wider text-amber-200">{t('v3.modifications.impact')}</div>
                <div className="mt-1 grid gap-2 sm:grid-cols-2 text-[11px] text-mist-300">
                  <div>{t('v3.modifications.estCost')}: {detail.impact.estAdditionalCost ?? '—'}</div>
                  <div>{t('v3.modifications.estTime')}: {detail.impact.estTimeImpactDays ?? '—'}</div>
                  <div>{t('v3.modifications.budgetImpact')}: {detail.impact.budgetImpact ?? '—'}</div>
                  <div>{t('v3.modifications.deadlineImpact')}: {detail.impact.deadlineImpactDays ?? '—'}</div>
                </div>
                {detail.impact.approvalDecision ? <div className="mt-1 text-[10px] text-mist-500">{detail.impact.approvalDecision}</div> : null}
              </div>
            ) : null}
            <div>
              <div className="text-[10px] uppercase tracking-wider text-mist-600">{t('v3.modifications.history')}</div>
              <div className="mt-1 space-y-1">
                {detail.history.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-[10.5px] text-mist-400">
                    <span className="mt-1 size-1.5 rounded-full bg-cyan-300/70" />
                    <span><span className="text-mist-200">{t(`v3.modificationStatus.${h.status}` as never)}</span> · {fmt.dateTime(h.at)}{h.note ? ` — ${h.note}` : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

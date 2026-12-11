import { useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, Flag, Plus, Target } from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import { Badge, Button, Card, CardHeader, EmptyState, InfoNote, Input, Modal, Progress, Select, Textarea } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Objective, ObjectiveStatus } from '@/data/types'

const statuses: ObjectiveStatus[] = ['not-started', 'in-progress', 'completed', 'delayed']

function statusTone(status: ObjectiveStatus) {
  if (status === 'completed') return 'emerald' as const
  if (status === 'delayed') return 'rose' as const
  if (status === 'in-progress') return 'cyan' as const
  return 'neutral' as const
}

export function ObjectivesPanel({ projectId }: { projectId: string }) {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt, lang } = useT()
  const [filter, setFilter] = useState<'all' | ObjectiveStatus>('all')
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState<Objective | null>(null)
  const [progressFor, setProgressFor] = useState<Objective | null>(null)
  const [progressVal, setProgressVal] = useState(0)
  const [form, setForm] = useState({
    title: '', description: '', departmentId: '', responsibleIds: [] as string[],
    startDate: new Date().toISOString().slice(0, 10), targetDate: '', priority: 'medium' as 'low' | 'medium' | 'high',
    criteria: '', status: 'not-started' as ObjectiveStatus, progress: 0,
  })
  const [formError, setFormError] = useState('')

  const objectives = useMemo(
    () => state.objectives.filter((o) => o.organizationId === state.organizationId && o.projectId === projectId),
    [state.objectives, state.organizationId, projectId],
  )
  const filtered = filter === 'all' ? objectives : objectives.filter((o) => o.status === filter)
  const today = new Date().toISOString().slice(0, 10)
  const overdue = objectives.filter((o) => o.status !== 'completed' && o.targetDate < today)
  const upcoming = objectives.filter((o) => o.status !== 'completed' && o.targetDate >= today)
  const stats = {
    total: objectives.length,
    notStarted: objectives.filter((o) => o.status === 'not-started').length,
    inProgress: objectives.filter((o) => o.status === 'in-progress').length,
    completed: objectives.filter((o) => o.status === 'completed').length,
    delayed: objectives.filter((o) => o.status === 'delayed').length,
  }

  const resetForm = () => { setForm({ title: '', description: '', departmentId: state.departments[0]?.id ?? '', responsibleIds: [], startDate: today, targetDate: '', priority: 'medium', criteria: '', status: 'not-started', progress: 0 }); setFormError('') }

  const submit = () => {
    if (!form.title.trim()) { setFormError(lang === 'fr' ? 'Le titre est requis.' : 'Title is required.'); return }
    if (!form.targetDate) { setFormError(lang === 'fr' ? 'La date cible est requise.' : 'Target date is required.'); return }
    if (form.startDate && form.targetDate < form.startDate) { setFormError(lang === 'fr' ? 'La date cible doit être après la date de début.' : 'Target date must be on or after start date.'); return }
    const deptId = form.departmentId || state.departments.find((d) => d.organizationId === state.organizationId)?.id || ''
    dispatch({ type: 'objective-create', input: { projectId, title: form.title.trim(), description: form.description.trim(), departmentId: deptId, responsibleIds: form.responsibleIds, startDate: form.startDate || today, targetDate: form.targetDate, priority: form.priority, criteria: form.criteria.split('\n').map((s) => s.trim()).filter(Boolean), status: form.status, progress: Number(form.progress) || 0 } })
    setOpen(false)
    resetForm()
    toast(lang === 'fr' ? 'Objectif créé (démo).' : 'Objective created (demo).', 'success')
  }

  const toggleResp = (id: string) => setForm((f) => ({ ...f, responsibleIds: f.responsibleIds.includes(id) ? f.responsibleIds.filter((x) => x !== id) : [...f.responsibleIds, id] }))

  return (
    <div className="space-y-4">
      <InfoNote tone="cyan" icon={Target}>
        {lang === 'fr' ? 'Objectifs du projet — suivi illustratif. La complétion est décidée par l’état/avancement, pas automatiquement par une tâche.' : 'Project objectives — illustrative tracking. Completion is set by status/progress, not automatically by an individual task.'}
      </InfoNote>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {([['total', stats.total], ['not-started', stats.notStarted], ['in-progress', stats.inProgress], ['completed', stats.completed], ['delayed', stats.delayed]] as const).map(([k, v]) => (
          <Card key={k} className="p-3">
            <div className="text-[9.5px] uppercase tracking-[0.14em] text-mist-600">{k === 'total' ? t('v3.objectives.total') : t(`v3.objectiveStatus.${k}` as never)}</div>
            <div className="mt-1 text-[20px] font-semibold text-mist-100 tnum">{v}</div>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader
          icon={Target}
          title={t('v3.objectives.title')}
          description={lang === 'fr' ? 'Définir, suivre et vérifier les objectifs du projet.' : 'Define, track, and verify what this project must achieve.'}
          action={<Button size="sm" variant="primary" icon={Plus} onClick={() => { resetForm(); setOpen(true) }}>{t('v3.objectives.new')}</Button>}
        />
        <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
          <Select value={filter} onChange={(e) => setFilter(e.target.value as any)} className="w-48">
            <option value="all">{t('common.all')}</option>
            {statuses.map((s) => <option key={s} value={s}>{t(`v3.objectiveStatus.${s}` as never)}</option>)}
          </Select>
          <Badge tone="rose">{t('v3.objectives.overdue')}: {overdue.length}</Badge>
          <Badge tone="neutral">{t('v3.objectives.upcoming')}: {upcoming.length}</Badge>
        </div>
        <div className="space-y-2 p-4 pt-0">
          {filtered.length === 0 ? <EmptyState icon={Target} title={t('v3.objectives.none')} /> : filtered.map((o) => {
            const dept = state.departments.find((d) => d.id === o.departmentId)
            const people = o.responsibleIds.map((id) => state.participants.find((p) => p.id === id)?.name).filter(Boolean).join(', ')
            const isOverdue = o.status !== 'completed' && o.targetDate < today
            return (
              <div key={o.id} className="rounded-xl border border-ink-600/70 bg-ink-800/30 p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-medium text-mist-100">{loc(o.title)}</span>
                      <Badge tone={statusTone(o.status)}>{t(`v3.objectiveStatus.${o.status}` as never)}</Badge>
                      <Badge tone={o.priority === 'high' ? 'amber' : o.priority === 'medium' ? 'cyan' : 'neutral'}>{o.priority}</Badge>
                      {isOverdue ? <Badge tone="rose">{t('v3.objectives.overdue')}</Badge> : null}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-[10.5px] text-mist-500">
                      <span>{t('v3.objectives.department')}: {dept ? loc(dept.name) : '—'}</span>
                      <span>{t('v3.objectives.responsible')}: {people || '—'}</span>
                      <span className="inline-flex items-center gap-1"><CalendarClock className="size-3" />{fmt.date(o.startDate)} → {fmt.date(o.targetDate)}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <Progress value={o.progress} className="h-1.5 flex-1" />
                      <span className="text-[10px] text-mist-400 tnum">{o.progress}%</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {o.status === 'not-started' ? <Button size="sm" variant="outline" onClick={() => dispatch({ type: 'objective-status', id: o.id, status: 'in-progress' })}>{t('v3.objectives.markStarted')}</Button> : null}
                    {o.status === 'in-progress' ? <>
                      <Button size="sm" variant="outline" onClick={() => { setProgressFor(o); setProgressVal(o.progress) }}>{t('v3.objectives.setProgress')}</Button>
                      <Button size="sm" variant="outline" icon={CheckCircle2} onClick={() => dispatch({ type: 'objective-status', id: o.id, status: 'completed' })}>{t('v3.objectives.markComplete')}</Button>
                    </> : null}
                    {(o.status === 'not-started' || o.status === 'in-progress') ? <Button size="sm" variant="ghost" icon={Flag} onClick={() => dispatch({ type: 'objective-status', id: o.id, status: 'delayed' })}>{t('v3.objectives.markDelayed')}</Button> : null}
                    <Button size="sm" variant="ghost" onClick={() => setDetail(o)}>{t('v3.objectives.details')}</Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={t('v3.objectives.createTitle')} size="lg">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2 text-[11px] text-mist-400">{lang === 'fr' ? 'Titre' : 'Title'}<Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className="sm:col-span-2 text-[11px] text-mist-400">{lang === 'fr' ? 'Description' : 'Description'}<Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></label>
          <label className="text-[11px] text-mist-400">{t('v3.objectives.department')}
            <Select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">—</option>
              {state.departments.filter((d) => d.organizationId === state.organizationId).map((d) => <option key={d.id} value={d.id}>{loc(d.name)}</option>)}
            </Select>
          </label>
          <label className="text-[11px] text-mist-400">{lang === 'fr' ? 'Priorité' : 'Priority'}
            <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as any })}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </Select>
          </label>
          <label className="text-[11px] text-mist-400">{t('v3.objectives.start')}<Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
          <label className="text-[11px] text-mist-400">{t('v3.objectives.target')}<Input type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} /></label>
          <label className="text-[11px] text-mist-400">{t('status.label')}
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ObjectiveStatus })}>
              {statuses.map((s) => <option key={s} value={s}>{t(`v3.objectiveStatus.${s}` as never)}</option>)}
            </Select>
          </label>
          <label className="text-[11px] text-mist-400">{t('v3.objectives.progress')} (%)<Input type="number" min={0} max={100} value={form.progress} onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })} /></label>
          <div className="sm:col-span-2">
            <div className="mb-1 text-[11px] text-mist-400">{t('v3.objectives.responsible')}</div>
            <div className="flex flex-wrap gap-2">
              {state.participants.filter((p) => p.organizationId === state.organizationId).map((p) => (
                <label key={p.id} className={cn('inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10.5px]', form.responsibleIds.includes(p.id) ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100' : 'border-ink-600 text-mist-400')}>
                  <input type="checkbox" checked={form.responsibleIds.includes(p.id)} onChange={() => toggleResp(p.id)} />
                  {p.name}
                </label>
              ))}
            </div>
          </div>
          <label className="sm:col-span-2 text-[11px] text-mist-400">{t('v3.objectives.criteria')} <span className="text-mist-600">({t('v3.objectives.criteriaHint')})</span>
            <Textarea value={form.criteria} onChange={(e) => setForm({ ...form, criteria: e.target.value })} rows={3} />
          </label>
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
            <p className="text-mist-400">{loc(detail.description)}</p>
            <div className="flex flex-wrap gap-2">
              <Badge tone={statusTone(detail.status)}>{t(`v3.objectiveStatus.${detail.status}` as never)}</Badge>
              <Badge tone="neutral">{detail.progress}%</Badge>
            </div>
            <div><div className="text-[10px] uppercase tracking-wider text-mist-600">{t('v3.objectives.criteria')}</div>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-mist-300">{detail.criteria.map((c, i) => <li key={i}>{loc(c)}</li>)}</ul>
            </div>
            <div className="text-[10.5px] text-mist-500">{t('v3.objectives.start')}: {fmt.date(detail.startDate)} · {t('v3.objectives.target')}: {fmt.date(detail.targetDate)}</div>
          </div>
        ) : null}
      </Modal>

      <Modal open={!!progressFor} onClose={() => setProgressFor(null)} title={t('v3.objectives.editProgress')}>
        <div className="space-y-3">
          <Input type="number" min={0} max={100} value={progressVal} onChange={(e) => setProgressVal(Number(e.target.value))} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setProgressFor(null)}>{t('common.cancel')}</Button>
            <Button variant="primary" onClick={() => { if (progressFor) { dispatch({ type: 'objective-progress', id: progressFor.id, progress: progressVal }); setProgressFor(null); toast(lang === 'fr' ? 'Avancement mis à jour.' : 'Progress updated.', 'success') } }}>{t('v3.objectives.save')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

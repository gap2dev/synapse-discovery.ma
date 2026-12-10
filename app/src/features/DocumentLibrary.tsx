import { useEffect, useMemo, useState } from 'react'
import {
  Bot,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileText,
  Filter,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  UploadCloud,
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
  DemoBadge,
  EmptyState,
  Field,
  InfoNote,
  Input,
  Modal,
  Select,
  StatusBadge,
  Textarea,
} from '@/components/ui'
import { downloadJson } from '@/lib/utils'
import type { DocAccess, DocCategory, DocStatus, Document } from '@/data/types'
import { l } from '@/data/types'

const categoryTone: Record<DocCategory, 'cyan' | 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate' | 'neutral'> = {
  design: 'violet',
  technical: 'cyan',
  permits: 'amber',
  finance: 'emerald',
  procurement: 'blue',
  reports: 'slate',
  validation: 'rose',
  legal: 'neutral',
}

const accessIcon: Record<DocAccess, typeof Lock> = {
  project: Users,
  restricted: Lock,
  finance: ShieldCheck,
  external: Users,
}

export function DocumentLibrary({
  projectId,
  initialFocusId,
  autoUpload,
  onUploadOpened,
}: {
  projectId?: string
  initialFocusId?: string
  autoUpload?: boolean
  onUploadOpened?: () => void
}) {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | DocCategory>('all')
  const [status, setStatus] = useState<'all' | DocStatus>('all')
  const [project, setProject] = useState(projectId ?? 'all')
  const [selected, setSelected] = useState<string | null>(initialFocusId ?? null)
  const [uploadOpen, setUploadOpen] = useState(false)

  useEffect(() => {
    if (initialFocusId) setSelected(initialFocusId)
  }, [initialFocusId])

  useEffect(() => {
    if (autoUpload) {
      setUploadOpen(true)
      onUploadOpened?.()
    }
  }, [autoUpload, onUploadOpened])

  const orgProjects = state.projects.filter((p) => p.organizationId === state.organizationId)
  const documents = useMemo(() => {
    const term = query.trim().toLowerCase()
    return state.documents
      .filter((doc) => doc.organizationId === state.organizationId)
      .filter((doc) => (projectId ? doc.projectId === projectId : project === 'all' || doc.projectId === project))
      .filter((doc) => category === 'all' || doc.category === category)
      .filter((doc) => status === 'all' || doc.status === status)
      .filter((doc) => !term || `${loc(doc.title)} ${doc.tags.join(' ')} ${loc(doc.description)}`.toLowerCase().includes(term))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [state.documents, state.organizationId, projectId, project, category, status, query, loc])

  const active = selected ? state.documents.find((doc) => doc.id === selected) : null
  const activeProject = active ? state.projects.find((p) => p.id === active.projectId) : null
  const activeOwner = active ? state.users.find((u) => u.id === active.ownerId) : null
  const versions = active ? state.documentVersions.filter((v) => v.documentId === active.id) : []

  const updateStatus = (doc: Document, next: DocStatus) => {
    dispatch({ type: 'document-status', id: doc.id, status: next })
    toast(t('documents.reviewUpdated'), 'success')
  }

  return (
    <div className="space-y-3">
      <Card className="p-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-mist-500" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('documents.searchPlaceholder')} className="pl-8.5" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
            {!projectId ? (
              <Select value={project} onChange={(event) => setProject(event.target.value)} aria-label={t('common.project')} className="min-w-[140px]">
                <option value="all">{t('documents.allProjects')}</option>
                {orgProjects.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
            ) : null}
            <Select value={category} onChange={(event) => setCategory(event.target.value as typeof category)} aria-label={t('common.category')} className="min-w-[130px]">
              <option value="all">{t('documents.allCategories')}</option>
              {(Object.keys(categoryTone) as DocCategory[]).map((item) => (
                <option key={item} value={item}>{t(`docCategory.${item}`)}</option>
              ))}
            </Select>
            <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} aria-label={t('common.status')} className="min-w-[125px]">
              <option value="all">{t('documents.allStatuses')}</option>
              {(['draft', 'in-review', 'approved', 'superseded'] as DocStatus[]).map((item) => (
                <option key={item} value={item}>{t(`status.document.${item}`)}</option>
              ))}
            </Select>
            <Button icon={Plus} variant="primary" onClick={() => setUploadOpen(true)}>{t('documents.upload')}</Button>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 px-1 text-[10.5px] text-mist-500">
          <Filter className="size-3" />
          {t('common.showing', { n: documents.length, total: state.documents.filter((d) => d.organizationId === state.organizationId).length })}
          <span className="ml-auto hidden items-center gap-1.5 sm:flex">
            <Badge tone="amber">{state.documents.filter((d) => d.organizationId === state.organizationId && d.status === 'in-review').length} {t('status.document.in-review').toLowerCase()}</Badge>
          </span>
        </div>
      </Card>

      {documents.length === 0 ? (
        <Card>
          <EmptyState
            icon={FileText}
            title={t('documents.empty')}
            description={t('documents.emptyDesc')}
            action={<Button icon={Plus} onClick={() => setUploadOpen(true)}>{t('documents.upload')}</Button>}
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-ink-700/60">
            {documents.map((doc) => {
              const owner = state.users.find((u) => u.id === doc.ownerId)
              const proj = state.projects.find((p) => p.id === doc.projectId)
              const AccessIcon = accessIcon[doc.access]
              return (
                <button
                  key={doc.id}
                  onClick={() => setSelected(doc.id)}
                  className="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-ink-800/50"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-ink-500/60 bg-ink-700/40 text-cyan-300/90">
                    {doc.status === 'approved' ? <FileCheck2 className="size-4" /> : <FileText className="size-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-medium text-mist-100 group-hover:text-white">{loc(doc.title)}</span>
                      <Badge tone={categoryTone[doc.category]}>{t(`docCategory.${doc.category}`)}</Badge>
                      {doc.aiClassification ? <Badge tone="violet" icon={Bot} className="text-[9.5px]">AI</Badge> : null}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-mist-500">
                      <span>{proj?.name}</span>
                      <span>·</span>
                      <span className="uppercase">{doc.version}</span>
                      <span>·</span>
                      <span>{doc.size}</span>
                      <span>·</span>
                      <span>{fmt.date(doc.updatedAt)}</span>
                      <span className="hidden items-center gap-1 sm:flex"><AccessIcon className="size-2.5" /> {t(`accessLevel.${doc.access}`)}</span>
                    </div>
                  </div>
                  <div className="hidden shrink-0 items-center gap-2 md:flex">
                    <StatusBadge status={doc.status} group="document" label={t(`status.document.${doc.status}`)} />
                    {owner ? <Avatar name={owner.name} tone={owner.tone} size="xs" /> : null}
                  </div>
                </button>
              )
            })}
          </div>
        </Card>
      )}

      <InfoNote tone="neutral" icon={ShieldCheck}>{t('documents.accessNote')}</InfoNote>

      {/* Detail */}
      <Modal
        open={Boolean(active)}
        onClose={() => setSelected(null)}
        title={active ? loc(active.title) : ''}
        subtitle={active ? `${activeProject?.name} · ${t(`docCategory.${active.category}`)} · ${active.version}` : undefined}
        size="lg"
        footer={
          active ? (
            <>
              <Button variant="ghost" icon={Download} onClick={() => { downloadJson(`${active.id}.json`, active); toast(t('documents.downloadNote'), 'warning') }}>
                {t('documents.download')}
              </Button>
              {active.status === 'draft' || active.status === 'superseded' ? (
                <Button onClick={() => updateStatus(active, 'in-review')} icon={Clock}>{t('documents.requestReview')}</Button>
              ) : null}
              {active.status === 'in-review' ? (
                <Button variant="primary" icon={CheckCircle2} onClick={() => updateStatus(active, 'approved')}>{t('documents.approve')}</Button>
              ) : null}
            </>
          ) : null
        }
      >
        {active ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={active.status} group="document" label={t(`status.document.${active.status}`)} />
              <Badge tone={categoryTone[active.category]}>{t(`docCategory.${active.category}`)}</Badge>
              <Badge tone="neutral" icon={accessIcon[active.access]}>{t(`accessLevel.${active.access}`)}</Badge>
              {active.tags.includes('illustrative') ? <Badge tone="amber">{t('demo.illustrative')}</Badge> : null}
            </div>

            <p className="text-[12.5px] leading-relaxed text-mist-300">{loc(active.description)}</p>

            <div className="grid gap-3 rounded-lg border border-ink-600/60 bg-ink-850/50 p-3 text-[11.5px] sm:grid-cols-2">
              <Meta label={t('common.owner')} value={activeOwner?.name ?? '—'} />
              <Meta label={t('documents.updated')} value={fmt.date(active.updatedAt)} />
              <Meta label={t('documents.currentVersion')} value={active.version} />
              <Meta label={t('documents.size')} value={active.size} />
              <Meta label={t('documents.linkedTo')} value={active.linkedTo ? loc(active.linkedTo) : t('registers.noLinked')} />
              <Meta label={t('documents.tags')} value={active.tags.join(' · ')} />
            </div>

            {active.aiClassification ? (
              <div className="rounded-lg border border-violet-400/25 bg-violet-400/[0.06] p-3">
                <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-violet-200">
                  <Bot className="size-3.5" /> {t('documents.aiSuggestion')} <DemoBadge label={t('demo.simulated')} tone="violet" />
                </div>
                <div className="mt-1 text-[12px] text-mist-200">{loc(active.aiClassification)}</div>
                <p className="mt-1 text-[10.5px] text-mist-500">{t('documents.aiSuggestionNote')}</p>
                <Button size="sm" variant="outline" className="mt-2" icon={CheckCircle2} onClick={() => { dispatch({ type: 'document-classification', id: active.id }); toast(t('common.saved'), 'success') }}>
                  {t('documents.confirmClassification')}
                </Button>
              </div>
            ) : null}

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-mist-400">
                <Clock className="size-3.5" /> {t('documents.versions')}
              </div>
              {versions.length === 0 ? (
                <p className="text-[11.5px] text-mist-500">{t('documents.noVersions')}</p>
              ) : (
                <div className="relative space-y-2 border-l border-ink-600 pl-4">
                  {versions.map((version) => {
                    const author = state.users.find((u) => u.id === version.authorId)
                    return (
                      <div key={version.id} className="relative">
                        <span className="absolute -left-[21px] top-1.5 size-2 rounded-full border border-ink-600 bg-cyan-400/80" />
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11.5px] font-semibold text-mist-200">{version.version}</span>
                          <span className="text-[10px] text-mist-500">{fmt.date(version.date)}</span>
                          <span className="text-[10px] text-mist-500">· {author?.name}</span>
                        </div>
                        <p className="text-[11px] text-mist-400">{loc(version.note)}</p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <InfoNote tone="amber" icon={ShieldCheck} title={t('common.requiresApproval')}>{t('documents.approveNote')}</InfoNote>
          </div>
        ) : null}
      </Modal>

      <UploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} projectId={projectId} />
    </div>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className="mt-0.5 text-mist-300">{value}</div>
    </div>
  )
}

function UploadDialog({ open, onClose, projectId }: { open: boolean; onClose: () => void; projectId?: string }) {
  const { state, dispatch, toast } = useApp()
  const { t } = useT()
  const orgProjects = state.projects.filter((p) => p.organizationId === state.organizationId)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<DocCategory>('design')
  const [access, setAccess] = useState<DocAccess>('project')
  const [description, setDescription] = useState('')
  const [target, setTarget] = useState(projectId ?? orgProjects[0]?.id ?? '')

  const submit = () => {
    if (!title.trim()) return
    dispatch({
      type: 'document-add',
      input: {
        projectId: target,
        title: l(title.trim(), title.trim()),
        category,
        access,
        description: l(description.trim() || 'Simulated document added for demonstration.', description.trim() || 'Document simulé ajouté pour la démonstration.'),
      },
    })
    toast(t('toast.documentReviewed'), 'success')
    setTitle('')
    setDescription('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('documents.upload')}
      subtitle={t('documents.uploadNote')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" icon={UploadCloud} disabled={!title.trim()} onClick={submit}>{t('common.create')}</Button>
        </>
      }
    >
      <div className="space-y-3">
        <InfoNote tone="violet" icon={Bot}>{t('documents.uploadNote')}</InfoNote>
        <Field label={t('common.document')} required>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t('documents.searchPlaceholder')} autoFocus />
        </Field>
        {!projectId ? (
          <Field label={t('common.project')}>
            <Select value={target} onChange={(event) => setTarget(event.target.value)}>
              {orgProjects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </Select>
          </Field>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('common.category')}>
            <Select value={category} onChange={(event) => setCategory(event.target.value as DocCategory)}>
              {(Object.keys(categoryTone) as DocCategory[]).map((item) => (
                <option key={item} value={item}>{t(`docCategory.${item}`)}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('common.access')}>
            <Select value={access} onChange={(event) => setAccess(event.target.value as DocAccess)}>
              {(['project', 'restricted', 'finance', 'external'] as DocAccess[]).map((item) => (
                <option key={item} value={item}>{t(`accessLevel.${item}`)}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={t('common.description')}>
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} />
        </Field>
        <CardHeader title={t('common.demoData')} description={t('documents.accessNote')} className="text-[11px]" />
      </div>
    </Modal>
  )
}

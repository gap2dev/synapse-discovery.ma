import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  ClipboardList,
  Copy,
  FileText,
  GitBranch,
  Mail,
  MessageSquare,
  Phone,
  Search,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, InfoNote, Input, Modal, Select } from '@/components/ui'
import type { StakeholderType } from '@/data/types'
import { countLabel } from '@/lib/utils'

const typeTone: Record<StakeholderType, 'cyan' | 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate'> = {
  client: 'cyan',
  investor: 'violet',
  bank: 'emerald',
  architect: 'blue',
  engineering: 'blue',
  contractor: 'amber',
  subcontractor: 'amber',
  consultant: 'violet',
  fieldAgent: 'cyan',
  supplier: 'slate',
  authority: 'rose',
  internal: 'slate',
}

function CoordinationMap({ projectId, onSelect }: { projectId: string; onSelect: (id: string) => void }) {
  const { state } = useApp()
  const { t, loc } = useT()
  const parties = state.stakeholders.filter((s) => s.projectIds.includes(projectId) && s.organizationId === state.organizationId)
  const client = state.stakeholders.find((s) => s.projectIds.includes(projectId) && s.type === 'client')
  const project = state.projects.find((p) => p.id === projectId)
  const director = state.users.find((u) => u.id === project?.ownerId)

  return (
    <Card className="p-4">
      <CardHeader title={t('stakeholders.coordinationMap')} description={t('stakeholders.coordinationDesc')} icon={GitBranch} />
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-cyan-400/20 bg-cyan-400/[0.04] p-3 text-[11px]">
        {client ? (
          <button onClick={() => onSelect(client.id)} className="flex items-center gap-1.5 rounded-md border border-ink-500/60 px-2 py-1 text-mist-200 hover:border-cyan-400/40">
            <Avatar name={client.name} size="xs" tone="#22D3EE" /> {client.name}
          </button>
        ) : null}
        <ArrowUpRight className="size-3 text-mist-600" />
        {director ? (
          <span className="flex items-center gap-1.5 rounded-md border border-ink-500/60 px-2 py-1 text-mist-200">
            <Avatar name={director.name} size="xs" tone={director.tone} /> {director.name}
          </span>
        ) : null}
        <span className="text-[10px] text-mist-500">{t('stakeholders.synapseCounterpart')}</span>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {parties.map((party) => {
          const counterpart = state.users.find((u) => u.id === party.linkedUserId)
          const pending = state.actions.filter((a) => a.projectId === projectId && a.status !== 'done' && (a.stakeholderId === party.id || a.ownerId === party.linkedUserId)).length
          return (
            <button
              key={party.id}
              onClick={() => onSelect(party.id)}
              className="rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5 text-left transition-colors hover:border-cyan-400/30"
            >
              <div className="flex items-center gap-2">
                <Avatar name={party.name} size="xs" tone={typeTone[party.type] === 'slate' ? '#8B9BB4' : '#22D3EE'} />
                <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-mist-200">{party.name}</span>
                <Badge tone={typeTone[party.type]} className="shrink-0 text-[9px]">{t(`stakeholderType.${party.type}`)}</Badge>
              </div>
              <p className="mt-1.5 line-clamp-2 text-[10.5px] leading-snug text-mist-400">{loc(party.responsibilities[0] ?? party.role)}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[9.5px] text-mist-600">
                {counterpart ? <span>{counterpart.name}</span> : null}
                {pending ? <Badge tone="amber" className="text-[9px]">{countLabel(t, pending, 'stakeholders.actionCountOne', 'stakeholders.actionCountMany')}</Badge> : null}
              </div>
            </button>
          )
        })}
      </div>
    </Card>
  )
}

export function StakeholderDirectory({ projectId }: { projectId?: string }) {
  const { state, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [query, setQuery] = useState('')
  const [type, setType] = useState<'all' | StakeholderType>('all')
  const [selected, setSelected] = useState<string | null>(null)

  const orgProjects = state.projects.filter((p) => p.organizationId === state.organizationId)
  const stakeholders = useMemo(() => {
    const term = query.trim().toLowerCase()
    return state.stakeholders
      .filter((item) => item.organizationId === state.organizationId)
      .filter((item) => (projectId ? item.projectIds.includes(projectId) : true))
      .filter((item) => type === 'all' || item.type === type)
      .filter((item) => !term || `${item.name} ${item.company} ${loc(item.role)} ${item.email}`.toLowerCase().includes(term))
  }, [state.stakeholders, state.organizationId, projectId, type, query, loc])

  const active = selected ? state.stakeholders.find((item) => item.id === selected) : null
  const activeProjects = active ? orgProjects.filter((project) => active.projectIds.includes(project.id)) : []
  const activeDocuments = active ? state.documents.filter((document) => active.deliverableIds.includes(document.id)) : []
  const activeActions = active
    ? state.actions.filter(
        (action) =>
          action.status !== 'done' &&
          (action.stakeholderId === active.id || action.ownerId === active.linkedUserId) &&
          active.projectIds.includes(action.projectId),
      )
    : []
  const counterpart = active ? state.users.find((user) => user.id === active.linkedUserId) : undefined
  const reportsTo = active?.reportsTo
    ? state.stakeholders.find((item) => item.id === active.reportsTo) ?? state.users.find((user) => user.id === active.reportsTo)
    : undefined
  const activeClient = active?.clientId ? state.clients.find((client) => client.id === active.clientId) : undefined

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      toast(t('common.copied'), 'success')
    } catch {
      toast(email, 'default')
    }
  }

  return (
    <div className="space-y-3">
      <Card className="p-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-mist-500" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('stakeholders.searchPlaceholder')} className="pl-8.5" />
          </div>
          <div className="flex items-center gap-2">
            <Select value={type} onChange={(event) => setType(event.target.value as typeof type)} className="min-w-[160px]" aria-label={t('stakeholders.type')}>
              <option value="all">{t('stakeholders.allTypes')}</option>
              {(Object.keys(typeTone) as StakeholderType[]).map((item) => (
                <option key={item} value={item}>{t(`stakeholderType.${item}`)}</option>
              ))}
            </Select>
            <Badge tone="neutral" icon={Users}>{stakeholders.length}</Badge>
          </div>
        </div>
        <p className="mt-2 px-1 text-[10.5px] text-mist-500">{t('stakeholders.accessNote')}</p>
      </Card>

      {projectId ? <CoordinationMap projectId={projectId} onSelect={setSelected} /> : null}

      {stakeholders.length === 0 ? (
        <Card>
          <EmptyState icon={Users} title={t('stakeholders.noResults')} description={t('stakeholders.noResultsDesc')} />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {stakeholders.map((item) => {
            const projects = orgProjects.filter((project) => item.projectIds.includes(project.id))
            return (
              <Card key={item.id} interactive className="p-4">
                <button className="flex w-full items-start gap-2.5 text-left" onClick={() => setSelected(item.id)}>
                  <Avatar name={item.name} tone={typeTone[item.type] === 'slate' ? '#8B9BB4' : '#22D3EE'} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-[13px] font-semibold text-mist-100">{item.name}</span>
                      <Badge tone={typeTone[item.type]}>{t(`stakeholderType.${item.type}`)}</Badge>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-mist-400">{item.company}</span>
                    <span className="block truncate text-[10.5px] text-mist-500">{loc(item.role)}</span>
                    <span className="mt-1 block truncate text-[10px] text-cyan-200/70">{loc(item.responsibilities[0] ?? item.role)}</span>
                  </span>
                </button>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {projects.slice(0, 2).map((project) => (
                    <Badge key={project.id} tone="neutral" className="max-w-full">
                      <span className="size-1 rounded-full" style={{ backgroundColor: project.accent }} />
                      <span className="truncate">{project.name}</span>
                    </Badge>
                  ))}
                  {projects.length > 2 ? <Badge tone="neutral">+{projects.length - 2}</Badge> : null}
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-ink-600/60 pt-2">
                  <span className="text-[10px] text-mist-500">{t('stakeholders.lastContact')} · {fmt.date(item.lastContact)}</span>
                  <span className="flex items-center gap-1">
                    {item.access === 'restricted' ? <ShieldCheck className="size-3 text-amber-300/80" /> : <UserRound className="size-3 text-cyan-300/80" />}
                    <span className="text-[10px] text-mist-500">{t(`accessLevel.${item.access === 'full' ? 'full' : item.access === 'shared' ? 'shared' : 'restricted'}`)}</span>
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(active)}
        onClose={() => setSelected(null)}
        title={active ? active.name : ''}
        subtitle={active ? `${active.company} · ${loc(active.role)}` : undefined}
        footer={
          active ? (
            <>
              <Button icon={Copy} variant="ghost" onClick={() => copyEmail(active.email)}>{t('stakeholders.copyEmail')}</Button>
              <a href={`mailto:${active.email}`}><Button icon={Mail} variant="secondary">{t('stakeholders.email')}</Button></a>
              <a href={`tel:${active.phone.replace(/\s/g, '')}`}><Button icon={Phone} variant="primary">{t('stakeholders.phone')}</Button></a>
            </>
          ) : null
        }
      >
        {active ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={typeTone[active.type]} dot>{t(`stakeholderType.${active.type}`)}</Badge>
              <Badge tone={active.access === 'full' ? 'emerald' : active.access === 'shared' ? 'blue' : 'amber'} icon={ShieldCheck}>
                {t(`accessLevel.${active.access}`)}
              </Badge>
            </div>

            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500"><ClipboardList className="size-3" /> {t('stakeholders.responsibilities')}</div>
              <div className="space-y-1.5">
                {active.responsibilities.length === 0 ? <p className="text-[11px] text-mist-500">—</p> : null}
                {active.responsibilities.map((responsibility, index) => (
                  <div key={index} className="flex gap-2 rounded-lg border border-ink-600/50 bg-ink-800/40 p-2.5">
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span className="text-[11.5px] leading-relaxed text-mist-300">{loc(responsibility)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-ink-600/60 bg-ink-850/50 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500"><GitBranch className="size-3" /> {t('stakeholders.relationships')}</div>
              <p className="text-[11px] leading-relaxed text-mist-300">{loc(active.relationship)}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {counterpart ? <Badge tone="cyan" icon={UserRound}>{t('stakeholders.synapseCounterpart')}: {counterpart.name}</Badge> : null}
                {reportsTo ? <Badge tone="neutral">{t('stakeholders.reportsTo')}: {reportsTo.name}</Badge> : null}
                {activeClient ? <Link to={`/clients/${activeClient.id}`}><Badge tone="violet" icon={Building2}>{activeClient.name}</Badge></Link> : null}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500"><FileText className="size-3" /> {t('stakeholders.deliverables')}</div>
                <div className="space-y-1.5">
                  {activeDocuments.length === 0 ? <p className="text-[11px] text-mist-500">{t('stakeholders.noDeliverables')}</p> : null}
                  {activeDocuments.map((document) => (
                    <Link key={document.id} to={`/projects/${document.projectId}?tab=documents`} onClick={() => setSelected(null)} className="group flex items-center gap-1.5 rounded-md border border-ink-600/50 px-2 py-1.5 hover:border-cyan-400/30">
                      <FileText className="size-3 shrink-0 text-mist-600" />
                      <span className="min-w-0 flex-1 truncate text-[11px] text-mist-300 group-hover:text-cyan-200">{loc(document.title)}</span>
                      <Badge tone={document.status === 'in-review' ? 'amber' : document.status === 'approved' ? 'emerald' : 'neutral'} className="shrink-0 text-[9px]">{t(`status.document.${document.status}`)}</Badge>
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500"><ClipboardList className="size-3" /> {t('stakeholders.pendingActions')}</div>
                <div className="space-y-1.5">
                  {activeActions.length === 0 ? <p className="text-[11px] text-mist-500">{t('stakeholders.noActions')}</p> : null}
                  {activeActions.map((action) => (
                    <Link key={action.id} to={`/projects/${action.projectId}?tab=registers`} onClick={() => setSelected(null)} className="group flex items-center gap-1.5 rounded-md border border-ink-600/50 px-2 py-1.5 hover:border-cyan-400/30">
                      <span className="size-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span className="min-w-0 flex-1 truncate text-[11px] text-mist-300 group-hover:text-cyan-200">{loc(action.title)}</span>
                      <span className="shrink-0 text-[9px] text-mist-600">{fmt.dateShort(action.dueDate)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-ink-600/60 bg-ink-850/50 p-3">
                <div className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-wider text-mist-600"><Mail className="size-3" /> {t('stakeholders.email')}</div>
                <div className="mt-1 break-all text-[11.5px] text-mist-300">{active.email}</div>
              </div>
              <div className="rounded-lg border border-ink-600/60 bg-ink-850/50 p-3">
                <div className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-wider text-mist-600"><Phone className="size-3" /> {t('stakeholders.phone')}</div>
                <div className="mt-1 text-[11.5px] text-mist-300">{active.phone}</div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500"><Building2 className="size-3" /> {t('stakeholders.projects')}</div>
              <div className="flex flex-wrap gap-1.5">
                {activeProjects.map((project) => (
                  <Badge key={project.id} tone="neutral">{project.name}</Badge>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500"><MessageSquare className="size-3" /> {t('stakeholders.communications')}</div>
              <div className="space-y-2 border-l border-ink-600 pl-4">
                {active.communications.map((communication, index) => (
                  <div key={index} className="relative">
                    <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-cyan-400/70" />
                    <div className="text-[11.5px] text-mist-300">{loc(communication.subject)}</div>
                    <div className="flex items-center gap-2 text-[10px] text-mist-500">
                      <CalendarDays className="size-3" /> {fmt.date(communication.date)} · {communication.channel}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <InfoNote tone="amber" icon={ShieldCheck}>{t('stakeholders.accessNote')}</InfoNote>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  FileText,
  FolderKanban,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import { useApp, useOrgClients, useOrgMandates } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  InfoNote,
  Input,
  SectionHeader,
  Select,
} from '@/components/ui'
import type { Tone } from '@/components/ui'
import type { MandateStatus } from '@/data/types'
import { RelationshipChain, type ChainNode } from '@/features/RelationshipChain'

export const mandateTone: Record<MandateStatus, Tone> = {
  active: 'emerald',
  proposed: 'violet',
  'on-hold': 'amber',
  completed: 'neutral',
}

export function MandatesPage() {
  const { state } = useApp()
  const { t, loc } = useT()
  const mandates = useOrgMandates()
  const clients = useOrgClients()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | MandateStatus>('all')
  const [clientId, setClientId] = useState('all')

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return mandates.filter((mandate) => {
      const client = clients.find((c) => c.id === mandate.clientId)
      const matches = !term || `${mandate.code} ${loc(mandate.title)} ${loc(mandate.summary)} ${client?.name ?? ''}`.toLowerCase().includes(term)
      return matches && (status === 'all' || mandate.status === status) && (clientId === 'all' || mandate.clientId === clientId)
    })
  }, [mandates, clients, query, status, clientId, loc])

  return (
    <div className="space-y-5 animate-in-soft">
      <SectionHeader
        eyebrow={t('nav.group.overview')}
        title={t('mandate.title')}
        description={t('mandate.description')}
        actions={
          <>
            <Badge tone="violet" icon={BriefcaseBusiness}>{t('mandate.mandateCount', { n: mandates.length })}</Badge>
            <Badge tone="amber">{t('demo.illustrative')}</Badge>
          </>
        }
      />

      <InfoNote tone="violet" icon={Sparkles}>{t('mandate.illustrative')}</InfoNote>

      <Card className="p-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-mist-500" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('mandate.searchPlaceholder')} className="pl-8.5" aria-label={t('common.search')} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="min-w-[150px]" aria-label={t('common.status')}>
              <option value="all">{t('mandate.allStatuses')}</option>
              {(['active', 'proposed', 'on-hold', 'completed'] as MandateStatus[]).map((item) => (
                <option key={item} value={item}>{t(`status.mandate.${item}`)}</option>
              ))}
            </Select>
            <Select value={clientId} onChange={(event) => setClientId(event.target.value)} className="min-w-[170px]" aria-label={t('mandate.client')}>
              <option value="all">{t('mandate.allClients')}</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </Select>
          </div>
        </div>
        <p className="mt-2 px-1 text-[10.5px] text-mist-500">{t('common.showing', { n: filtered.length, total: mandates.length })}</p>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={BriefcaseBusiness}
            title={t('mandate.empty')}
            description={t('mandate.emptyDesc')}
            action={<Button onClick={() => { setQuery(''); setStatus('all'); setClientId('all') }}>{t('common.clear')}</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((mandate, index) => {
            const client = clients.find((c) => c.id === mandate.clientId)
            const lead = state.users.find((u) => u.id === mandate.leadId)
            return (
              <motion.button
                key={mandate.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                whileHover={{ y: -3 }}
                onClick={() => navigate(`/mandates/${mandate.id}`)}
                className="surface group rounded-[var(--radius-panel)] p-4 text-left transition-colors hover:border-cyan-400/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-mist-500">{mandate.code}</span>
                    <h3 className="mt-0.5 text-[14px] font-semibold leading-tight text-mist-100 group-hover:text-white">{loc(mandate.title)}</h3>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-mist-600 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge tone={mandateTone[mandate.status]} dot>{t(`status.mandate.${mandate.status}`)}</Badge>
                  <Badge tone="neutral" icon={Building2}>{client?.name ?? '—'}</Badge>
                </div>
                <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-relaxed text-mist-400">{loc(mandate.summary)}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-ink-600/60 pt-2.5 text-[10.5px]">
                  <span className="flex min-w-0 items-center gap-1.5 text-mist-500"><Users className="size-3 shrink-0" /> <span className="truncate">{lead?.name ?? '—'}</span></span>
                  <span className="flex min-w-0 items-center gap-1.5 text-mist-500"><CalendarClock className="size-3 shrink-0" /> <span className="truncate">{mandate.projectIds.length} {t('common.projects').toLowerCase()}</span></span>
                </div>
              </motion.button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function MandateProfilePage() {
  const { mandateId = '' } = useParams()
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const mandate = state.mandates.find((item) => item.id === mandateId && item.organizationId === state.organizationId)

  if (!mandate) {
    return (
      <Card className="mx-auto mt-10 max-w-lg">
        <EmptyState
          icon={BriefcaseBusiness}
          title={t('mandate.notFound')}
          description={t('mandate.notFoundDesc')}
          action={<Link to="/mandates"><Button icon={ArrowLeft}>{t('mandate.back')}</Button></Link>}
        />
      </Card>
    )
  }

  const client = state.clients.find((c) => c.id === mandate.clientId)
  const lead = state.users.find((u) => u.id === mandate.leadId)
  const projects = state.projects.filter((p) => mandate.projectIds.includes(p.id) && p.organizationId === state.organizationId)
  const stakeholders = state.stakeholders.filter((s) => s.projectIds.some((id) => mandate.projectIds.includes(id)))
  const documents = state.documents.filter((d) => mandate.projectIds.includes(d.projectId)).slice(0, 6)
  const decisions = state.decisions.filter((d) => mandate.projectIds.includes(d.projectId) && d.status === 'pending')

  const nodes: ChainNode[] = [
    ...(client ? [{ id: client.id, label: client.name, sublabel: t('client.profile'), to: `/clients/${client.id}`, accent: client.accent, tone: 'cyan' as Tone }] : []),
    { id: mandate.id, label: loc(mandate.title), sublabel: mandate.code, to: `/mandates/${mandate.id}`, tone: mandateTone[mandate.status] },
    ...projects.slice(0, 2).map((p) => ({ id: p.id, label: p.name, sublabel: t(`status.phase.${p.phase}`), to: `/projects/${p.id}`, accent: p.accent })),
  ]

  return (
    <div className="space-y-4 animate-in-soft">
      <Link to="/mandates" className="inline-flex items-center gap-1.5 text-[11.5px] text-mist-500 transition-colors hover:text-cyan-300">
        <ArrowLeft className="size-3.5" /> {t('mandate.back')}
      </Link>

      <Card className="overflow-hidden">
        <div className="relative p-4 sm:p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-60" style={{ background: 'radial-gradient(600px 120px at 10% 0%, rgba(167,139,250,0.18), transparent)' }} />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-mist-500">{mandate.code}</span>
                <Badge tone={mandateTone[mandate.status]} dot>{t(`status.mandate.${mandate.status}`)}</Badge>
                <Badge tone="amber">{t('demo.illustrative')}</Badge>
              </div>
              <h1 className="mt-1.5 font-display text-[24px] font-semibold leading-tight text-mist-100 sm:text-[28px]">{loc(mandate.title)}</h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[11.5px] text-mist-500">
                {client ? (
                  <Link to={`/clients/${client.id}`} className="inline-flex items-center gap-1 hover:text-cyan-300"><Building2 className="size-3" /> {client.name}</Link>
                ) : null}
                <span>·</span>
                <span className="inline-flex items-center gap-1"><Users className="size-3" /> {lead?.name ?? '—'}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1"><CalendarClock className="size-3" /> {t('mandate.reviewDate')}: {fmt.date(mandate.reviewDate)}</span>
              </p>
              <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-mist-300">{loc(mandate.summary)}</p>
            </div>
            {projects[0] ? (
              <Link to={`/projects/${projects[0].id}`}>
                <Button size="sm" variant="primary" icon={FolderKanban}>{t('client.projects')}</Button>
              </Link>
            ) : null}
          </div>
        </div>
      </Card>

      <InfoNote tone={mandate.status === 'proposed' ? 'violet' : 'amber'} icon={Sparkles}>
        {mandate.status === 'proposed' ? t('mandate.proposedNote') : t('mandate.illustrative')}
      </InfoNote>

      <Card className="p-4">
        <CardHeader title={t('client.chainTitle')} description={t('client.chainDesc')} icon={FolderKanban} />
        <div className="mt-3"><RelationshipChain nodes={nodes} /></div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-4">
          <CardHeader title={t('mandate.objectives')} description={t('mandate.illustrative')} icon={Target} />
          <div className="mt-3 space-y-2">
            {mandate.objectives.map((objective, index) => (
              <div key={index} className="flex gap-2 rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-cyan-300" />
                <span className="text-[11.5px] leading-relaxed text-mist-300">{loc(objective)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500">{t('mandate.successMeasures', { n: mandate.successMeasures.length })}</div>
            <div className="space-y-1.5">
              {mandate.successMeasures.map((measure, index) => (
                <div key={index} className="flex gap-2 text-[11px] text-mist-400"><BadgeCheck className="size-3 shrink-0 text-emerald-300/80" /> <span>{loc(measure)}</span></div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('mandate.scope')} description={t('mandate.illustrative')} icon={BriefcaseBusiness} />
          <div className="mt-3 space-y-2">
            {mandate.scope.map((item, index) => (
              <div key={index} className="flex gap-2 rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-cyan-400" />
                <span className="text-[11.5px] leading-relaxed text-mist-300">{loc(item)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-ink-600/60 pt-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-mist-500"><ShieldAlert className="size-3" /> {t('mandate.exclusions')}</div>
            {mandate.exclusions.map((item, index) => (
              <p key={index} className="text-[11px] leading-relaxed text-mist-400">{loc(item)}</p>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('mandate.projects')} description={t('portfolio.compareDesc')} icon={FolderKanban} />
          <div className="mt-3 space-y-2">
            {projects.length === 0 ? (
              <EmptyState icon={FolderKanban} title={t('mandate.noProjects')} className="py-8" />
            ) : (
              projects.map((project) => (
                <Link key={project.id} to={`/projects/${project.id}`} className="group block rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5 transition-colors hover:border-cyan-400/30">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full" style={{ backgroundColor: project.accent }} />
                    <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-mist-100 group-hover:text-white">{project.name}</span>
                    <ArrowUpRight className="size-3 text-mist-600 group-hover:text-cyan-300" />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-4 text-[10px] text-mist-500">
                    <Badge tone="neutral">{t(`status.phase.${project.phase}`)}</Badge>
                    <Badge tone={project.health === 'at-risk' ? 'rose' : project.health === 'attention' ? 'amber' : 'emerald'}>{t(`status.health.${project.health}`)}</Badge>
                    <span>{project.progress}%</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-4">
          <CardHeader title={t('mandate.stakeholders')} description={t('stakeholders.coordinationDesc')} icon={Users} />
          <div className="mt-3 space-y-2">
            {stakeholders.length === 0 ? (
              <EmptyState icon={Users} title={t('mandate.noStakeholders')} className="py-8" />
            ) : (
              stakeholders.slice(0, 6).map((stakeholder) => (
                <div key={stakeholder.id} className="flex items-start gap-2 rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-medium text-mist-200">{stakeholder.name}</div>
                    <div className="truncate text-[10px] text-mist-500">{t(`stakeholderType.${stakeholder.type}`)} · {loc(stakeholder.role)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
          {projects[0] ? <Link to={`/projects/${projects[0].id}?tab=stakeholders`} className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-cyan-300 hover:text-cyan-200">{t('common.viewAll')} <ArrowUpRight className="size-3" /></Link> : null}
        </Card>

        <Card className="p-4">
          <CardHeader title={t('mandate.deliverables')} description={t('documents.description')} icon={FileText} />
          <div className="mt-3 space-y-2">
            {documents.length === 0 ? (
              <EmptyState icon={FileText} title={t('mandate.noDeliverables')} className="py-8" />
            ) : (
              documents.map((document) => (
                <Link key={document.id} to={`/projects/${document.projectId}?tab=documents`} className="group flex items-center gap-2 rounded-lg px-1 py-1.5 hover:bg-ink-800/50">
                  <FileText className="size-3.5 shrink-0 text-mist-600" />
                  <span className="min-w-0 flex-1 truncate text-[11.5px] text-mist-300 group-hover:text-cyan-200">{loc(document.title)}</span>
                  <Badge tone={document.status === 'in-review' ? 'amber' : document.status === 'approved' ? 'emerald' : 'neutral'} className="shrink-0 text-[9px]">{t(`status.document.${document.status}`)}</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('mandate.decisions')} description={t('exec.approvalsDesc')} icon={BadgeCheck} />
          <div className="mt-3 space-y-2">
            {decisions.length === 0 ? (
              <EmptyState icon={BadgeCheck} title={t('exec.allClear')} description={t('exec.noAlertsDesc')} className="py-8" />
            ) : (
              decisions.map((decision) => (
                <Link key={decision.id} to={`/projects/${decision.projectId}?tab=registers`} className="group flex items-start gap-2 rounded-lg border border-amber-400/20 bg-amber-400/[0.04] p-2.5 transition-colors hover:border-amber-400/40">
                  <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-amber-200" />
                  <span className="min-w-0">
                    <span className="block text-[11.5px] leading-snug text-mist-200 group-hover:text-white">{loc(decision.title)}</span>
                    <span className="mt-0.5 block text-[10px] text-mist-500">{t('common.dueDate')}: {fmt.date(decision.dueDate)}</span>
                  </span>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

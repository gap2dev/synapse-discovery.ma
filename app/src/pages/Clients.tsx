import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  FileText,
  FolderKanban,
  Mail,
  MapPin,
  Search,
  Sparkles,
  Users,
} from 'lucide-react'
import { useApp, useOrgClients, useOrgMandates, useOrgProjects } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Avatar,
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
import type { ClientStatus } from '@/data/types'
import { RelationshipChain, type ChainNode } from '@/features/RelationshipChain'
import { countLabel } from '@/lib/utils'

const clientTone: Record<ClientStatus, Tone> = {
  active: 'emerald',
  prospective: 'violet',
  closed: 'neutral',
}

const mandateTone: Record<string, Tone> = {
  active: 'emerald',
  proposed: 'violet',
  'on-hold': 'amber',
  completed: 'neutral',
}

export function ClientsPage() {
  const { state } = useApp()
  const { t, loc } = useT()
  const clients = useOrgClients()
  const mandates = useOrgMandates()
  const projects = useOrgProjects()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | ClientStatus>('all')

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return clients.filter((client) => {
      const matches = !term || `${client.name} ${loc(client.sector)} ${loc(client.location)} ${loc(client.summary)}`.toLowerCase().includes(term)
      return matches && (status === 'all' || client.status === status)
    })
  }, [clients, query, status, loc])

  const activeMandates = mandates.filter((m) => m.status === 'active').length

  return (
    <div className="space-y-5 animate-in-soft">
      <SectionHeader
        eyebrow={t('nav.group.overview')}
        title={t('client.title')}
        description={t('client.description')}
        actions={
          <>
            <Badge tone="cyan" icon={Building2}>{t('client.clientCount', { n: clients.length })}</Badge>
            <Badge tone="emerald" icon={BriefcaseBusiness}>{t('exec.mandateMeta', { n: activeMandates })}</Badge>
          </>
        }
      />

      <InfoNote tone="violet" icon={Sparkles}>{t('client.illustrative')}</InfoNote>

      <Card className="p-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-mist-500" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('client.searchPlaceholder')}
              className="pl-8.5"
              aria-label={t('common.search')}
            />
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="min-w-[170px]" aria-label={t('common.status')}>
            <option value="all">{t('client.allStatuses')}</option>
            {(['active', 'prospective', 'closed'] as ClientStatus[]).map((item) => (
              <option key={item} value={item}>{t(`status.client.${item}`)}</option>
            ))}
          </Select>
        </div>
        <p className="mt-2 px-1 text-[10.5px] text-mist-500">{t('common.showing', { n: filtered.length, total: clients.length })}</p>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Building2}
            title={t('client.empty')}
            description={t('client.emptyDesc')}
            action={<Button onClick={() => { setQuery(''); setStatus('all') }}>{t('common.clear')}</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client, index) => {
            const clientMandates = mandates.filter((m) => m.clientId === client.id)
            const clientProjects = projects.filter((p) => clientMandates.some((m) => m.projectIds.includes(p.id)))
            const contact = state.stakeholders.find((s) => s.id === client.contactId)
            return (
              <motion.button
                key={client.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                whileHover={{ y: -3 }}
                onClick={() => navigate(`/clients/${client.id}`)}
                className="surface group rounded-[var(--radius-panel)] p-4 text-left transition-colors hover:border-cyan-400/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-[11px] font-bold"
                      style={{ backgroundColor: `${client.accent}22`, color: client.accent }}
                    >
                      {client.shortName.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[14px] font-semibold text-mist-100 group-hover:text-white">{client.name}</h3>
                      <p className="truncate text-[10.5px] text-mist-500">{loc(client.sector)}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-mist-600 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge tone={clientTone[client.status]} dot>{t(`status.client.${client.status}`)}</Badge>
                  <Badge tone="neutral" icon={BriefcaseBusiness}>{countLabel(t, clientMandates.length, 'client.mandateCountOne', 'client.mandateCount')}</Badge>
                  <Badge tone="neutral" icon={FolderKanban}>{countLabel(t, clientProjects.length, 'client.projectCountOne', 'client.projectCount')}</Badge>
                </div>
                <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-relaxed text-mist-400">{loc(client.summary)}</p>
                <div className="mt-3 flex items-center justify-between border-t border-ink-600/60 pt-2.5 text-[10.5px]">
                  <span className="flex min-w-0 items-center gap-1.5 text-mist-500">
                    <MapPin className="size-3 shrink-0" /> <span className="truncate">{loc(client.location)}</span>
                  </span>
                  {contact ? (
                    <span className="flex min-w-0 items-center gap-1.5 text-mist-400">
                      <Avatar name={contact.name} size="xs" tone={client.accent} />
                      <span className="truncate">{contact.name}</span>
                    </span>
                  ) : null}
                </div>
              </motion.button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function ClientProfilePage() {
  const { clientId = '' } = useParams()
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const client = state.clients.find((item) => item.id === clientId && item.organizationId === state.organizationId)
  const mandates = useOrgMandates()
  const projects = useOrgProjects()

  if (!client) {
    return (
      <Card className="mx-auto mt-10 max-w-lg">
        <EmptyState
          icon={Building2}
          title={t('client.notFound')}
          description={t('client.notFoundDesc')}
          action={<Link to="/clients"><Button icon={ArrowLeft}>{t('client.back')}</Button></Link>}
        />
      </Card>
    )
  }

  const clientMandates = mandates.filter((m) => m.clientId === client.id)
  const projectIds = [...new Set(clientMandates.flatMap((m) => m.projectIds))]
  const clientProjects = projects.filter((p) => projectIds.includes(p.id))
  const contacts = state.stakeholders.filter((s) => s.clientId === client.id || s.company === client.name)
  const documents = state.documents.filter((d) => projectIds.includes(d.projectId)).slice(0, 6)

  const nodes: ChainNode[] = [
    { id: client.id, label: client.name, sublabel: t('client.profile'), to: `/clients/${client.id}`, accent: client.accent, tone: 'cyan' },
    ...clientMandates.slice(0, 2).map((m) => ({ id: m.id, label: loc(m.title), sublabel: m.code, to: `/mandates/${m.id}`, tone: mandateTone[m.status] as Tone })),
    ...clientProjects.slice(0, 2).map((p) => ({ id: p.id, label: p.name, sublabel: t(`status.phase.${p.phase}`), to: `/projects/${p.id}`, accent: p.accent })),
  ]

  return (
    <div className="space-y-4 animate-in-soft">
      <Link to="/clients" className="inline-flex items-center gap-1.5 text-[11.5px] text-mist-500 transition-colors hover:text-cyan-300">
        <ArrowLeft className="size-3.5" /> {t('client.back')}
      </Link>

      <Card className="overflow-hidden">
        <div className="relative p-4 sm:p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-60" style={{ background: `radial-gradient(600px 120px at 10% 0%, ${client.accent}22, transparent)` }} />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={clientTone[client.status]} dot>{t(`status.client.${client.status}`)}</Badge>
                <Badge tone="neutral" icon={Building2}>{loc(client.sector)}</Badge>
                <Badge tone="amber">{t('demo.illustrative')}</Badge>
              </div>
              <h1 className="mt-2 font-display text-[24px] font-semibold leading-tight text-mist-100 sm:text-[28px]">{client.name}</h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[11.5px] text-mist-500">
                <span className="inline-flex items-center gap-1"><MapPin className="size-3" /> {loc(client.location)}</span>
                <span>·</span>
                <span>{countLabel(t, clientMandates.length, 'client.mandateCountOne', 'client.mandateCount')}</span>
                <span>·</span>
                <span>{countLabel(t, clientProjects.length, 'client.projectCountOne', 'client.projectCount')}</span>
              </p>
              <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-mist-300">{loc(client.summary)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {clientMandates[0] ? (
                <Link to={`/mandates/${clientMandates[0].id}`}>
                  <Button size="sm" variant="primary" icon={BriefcaseBusiness}>{t('client.viewMandate')}</Button>
                </Link>
              ) : null}
              {clientProjects[0] ? (
                <Link to={`/projects/${clientProjects[0].id}`}>
                  <Button size="sm" variant="outline" icon={FolderKanban}>{t('common.open')}</Button>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </Card>

      <InfoNote tone="amber" icon={Sparkles}>{t('client.illustrative')}</InfoNote>

      <Card className="p-4">
        <CardHeader title={t('client.chainTitle')} description={t('client.chainDesc')} icon={FolderKanban} />
        <div className="mt-3">
          <RelationshipChain nodes={nodes} />
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-4">
          <CardHeader title={t('client.relationship')} description={t('engagement.description')} icon={Users} />
          <p className="mt-3 text-[12px] leading-relaxed text-mist-300">{loc(client.relationship)}</p>
          <div className="mt-3 space-y-2 border-t border-ink-600/60 pt-3">
            {contacts.map((contact) => (
              <div key={contact.id} className="flex items-center gap-2.5 rounded-lg border border-ink-600/50 bg-ink-800/40 p-2.5">
                <Avatar name={contact.name} size="sm" tone={client.accent} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11.5px] font-medium text-mist-200">{contact.name}</div>
                  <div className="truncate text-[10px] text-mist-500">{loc(contact.role)} · {contact.company}</div>
                </div>
                <a href={`mailto:${contact.email}`} aria-label={t('stakeholders.email')} className="text-mist-500 hover:text-cyan-300">
                  <Mail className="size-3.5" />
                </a>
              </div>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <div className="p-4">
            <CardHeader title={t('client.mandates')} description={t('mandate.description')} icon={BriefcaseBusiness} />
            <div className="mt-3 space-y-2">
              {clientMandates.length === 0 ? (
                <EmptyState icon={BriefcaseBusiness} title={t('client.noMandates')} className="py-8" />
              ) : (
                clientMandates.map((mandate) => {
                  const lead = state.users.find((u) => u.id === mandate.leadId)
                  const mandateProjects = projects.filter((p) => mandate.projectIds.includes(p.id))
                  return (
                    <Link key={mandate.id} to={`/mandates/${mandate.id}`} className="group block rounded-lg border border-ink-600/50 bg-ink-800/35 p-3 transition-colors hover:border-cyan-400/30 hover:bg-ink-800/60">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{mandate.code}</span>
                        <Badge tone={mandateTone[mandate.status]} dot>{t(`status.mandate.${mandate.status}`)}</Badge>
                        <span className="ml-auto text-[10px] text-mist-500">{fmt.date(mandate.reviewDate)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-[12.5px] font-medium text-mist-100 group-hover:text-white">{loc(mandate.title)}</span>
                        <ArrowUpRight className="size-3 text-mist-600 group-hover:text-cyan-300" />
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-mist-400">{loc(mandate.summary)}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-mist-500">
                        <Badge tone="neutral" icon={Users}>{lead?.name ?? '—'}</Badge>
                        {mandateProjects.map((project) => (
                          <Badge key={project.id} tone="neutral" icon={FolderKanban}>{project.name}</Badge>
                        ))}
                      </div>
                    </Link>
                  )
                })
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-4">
          <CardHeader title={t('client.projects')} description={t('portfolio.compareDesc')} icon={FolderKanban} />
          <div className="mt-3 space-y-2">
            {clientProjects.length === 0 ? (
              <EmptyState icon={FolderKanban} title={t('client.noProjects')} className="py-8" />
            ) : (
              clientProjects.map((project) => (
                <Link key={project.id} to={`/projects/${project.id}`} className="group flex items-center gap-3 rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5 transition-colors hover:border-cyan-400/30">
                  <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: project.accent }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium text-mist-100 group-hover:text-white">{project.name}</span>
                    <span className="block truncate text-[10px] text-mist-500">{loc(project.location)} · {t(`status.phase.${project.phase}`)}</span>
                  </span>
                  <Badge tone="neutral">{t(`status.health.${project.health}`)}</Badge>
                  <ArrowUpRight className="size-3.5 text-mist-600 group-hover:text-cyan-300" />
                </Link>
              ))
            )}
          </div>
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
                  <Badge tone={document.status === 'in-review' ? 'amber' : document.status === 'approved' ? 'emerald' : 'neutral'} className="shrink-0 text-[9px]">
                    {t(`status.document.${document.status}`)}
                  </Badge>
                </Link>
              ))
            )}
          </div>
          {clientProjects[0] ? (
            <Link to={`/projects/${clientProjects[0].id}?tab=documents`} className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-cyan-300 hover:text-cyan-200">
              {t('common.viewAll')} <ArrowUpRight className="size-3" />
            </Link>
          ) : null}
        </Card>
      </div>
    </div>
  )
}

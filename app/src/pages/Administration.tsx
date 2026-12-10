import { useState } from 'react'
import {
  Activity,
  Boxes,
  CheckCircle2,
  CircleSlash,
  Database,
  Plug,
  ServerCog,
  ShieldCheck,
  Sparkles,
  ToggleLeft,
  Workflow,
} from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  InfoNote,
  SectionHeader,
  StatusBadge,
  Tabs,
  Toggle,
} from '@/components/ui'
import { cn } from '@/lib/utils'

type AdminTab = 'platform' | 'integrations' | 'automationVisibility' | 'systemActivity'

interface Integration {
  key: string
  name: string
  kind: string
  detail: string
  connected: boolean
}

const integrations: Integration[] = [
  { key: 'modelProvider', name: 'AI provider', kind: 'LLM', detail: 'No provider is connected. AI output is scripted locally.', connected: false },
  { key: 'workflowEngine', name: 'n8n / workflow engine', kind: 'Automation', detail: 'Automation runs are deterministic simulations in the reducer.', connected: false },
  { key: 'storageProvider', name: 'Document storage', kind: 'Object storage', detail: 'Documents are metadata-only in this prototype.', connected: false },
  { key: 'notifications', name: 'Notification delivery', kind: 'Email / messaging', detail: 'Notifications stay in the local in-app inbox.', connected: false },
  { key: 'operator', name: 'Synapse operator console', kind: 'Internal', detail: 'Operator tooling is represented, not operational.', connected: false },
]

const flags: { id: string; label: string; desc: string }[] = [
  { id: 'ai', label: 'AI workspace', desc: 'Simulated analysis with human review.' },
  { id: 'automation', label: 'Automation simulations', desc: 'Deterministic run records and notifications.' },
  { id: 'finance', label: 'Financial coordination', desc: 'Restricted financial module and illustrative totals.' },
  { id: 'workflows', label: 'Operational workflows', desc: 'Checklist templates and dated runs.' },
  { id: 'field', label: 'Field agent workspace', desc: 'Simulated site visits, reports and verifications.' },
  { id: 'participants', label: 'Participant workspaces', desc: 'Simulated participant preview and effective-access display.' },
]

export function AdministrationPage() {
  const { state, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [tab, setTab] = useState<AdminTab>('platform')
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ ai: true, automation: true, finance: true, workflows: true, field: true, participants: true })

  const organizations = state.organizations
  const systemEvents = state.audit.filter((event) => event.organizationId === state.organizationId).slice(0, 8)

  const stats = [
    { label: t('admin.tenants'), value: String(organizations.length), icon: Boxes },
    { label: t('admin.activeUsers'), value: String(state.users.length), icon: ShieldCheck },
    { label: t('admin.auditEvents'), value: String(state.audit.length), icon: Activity },
    { label: t('admin.automationRuns'), value: String(state.automationRuns.length), icon: Workflow },
  ]

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><ServerCog className="size-3.5" /> {t('admin.operatorOnly')}</>}
        title={t('admin.title')}
        description={t('admin.description')}
        actions={<Badge tone="violet" dot>{t('demo.noBackend')}</Badge>}
      />

      <InfoNote tone="amber" icon={ShieldCheck}>{t('admin.operatorNote')}</InfoNote>

      <Tabs
        items={[
          { id: 'platform', label: t('admin.platform') },
          { id: 'integrations', label: t('admin.integrations') },
          { id: 'automationVisibility', label: t('admin.automationVisibility') },
          { id: 'systemActivity', label: t('admin.systemActivity'), count: systemEvents.length },
        ]}
        value={tab}
        onChange={(id) => setTab(id as AdminTab)}
      />

      {tab === 'platform' ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label} className="flex items-center gap-3 p-3.5">
                  <span className="grid size-9 place-items-center rounded-lg border border-ink-500/60 bg-ink-700/40 text-cyan-300"><Icon className="size-4" /></span>
                  <div>
                    <div className="text-[9.5px] uppercase tracking-wider text-mist-500">{stat.label}</div>
                    <div className="text-[18px] font-semibold leading-tight text-mist-100 tnum">{stat.value}</div>
                  </div>
                </Card>
              )
            })}
          </div>

          <Card className="overflow-hidden">
            <div className="border-b border-ink-600/60 p-4">
              <CardHeader title={t('admin.tenants')} description={t('admin.tenantsDesc')} icon={Boxes} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[11px]">
                <thead>
                  <tr className="border-b border-ink-700/60 text-[9px] uppercase tracking-wider text-mist-500">
                    <th className="px-4 py-2 font-medium">{t('admin.tenant')}</th>
                    <th className="px-2 py-2 font-medium">{t('admin.tenantType')}</th>
                    <th className="px-2 py-2 font-medium">{t('admin.usersCount')}</th>
                    <th className="px-2 py-2 font-medium">{t('admin.plan')}</th>
                    <th className="px-4 py-2 font-medium">{t('common.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {organizations.map((org) => {
                    const users = state.users.filter((user) => user.organizationId === org.id)
                    const isCurrent = org.id === state.organizationId
                    return (
                      <tr key={org.id} className={cn('border-b border-ink-700/40 last:border-0', isCurrent && 'bg-cyan-400/[0.04]')}>
                        <td className="px-4 py-2.5">
                          <div className="font-medium text-mist-200">{org.name}</div>
                          <div className="text-[9.5px] text-mist-500">{loc(org.location)}</div>
                        </td>
                        <td className="px-2 py-2.5">
                          <Badge tone={org.kind === 'synapse' ? 'cyan' : 'neutral'}>{org.kind === 'synapse' ? t('admin.sourceTenant') : t('admin.demoTenant')}</Badge>
                        </td>
                        <td className="px-2 py-2.5 text-mist-300 tnum">{users.length}</td>
                        <td className="px-2 py-2.5 text-mist-400">{loc(org.plan)}</td>
                        <td className="px-4 py-2.5">
                          <Badge tone={isCurrent ? 'emerald' : 'neutral'} dot>{isCurrent ? t('organization.statusActive') : t('admin.healthOk')}</Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('admin.dataIsolationNote')}</div>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MiniStat label={t('admin.environment')} value={t('demo.demo')} />
            <MiniStat label={t('admin.version')} value="1.0.0" />
            <MiniStat label={t('admin.lastDeploy')} value={t('admin.seeded')} />
            <MiniStat label={t('admin.rls')} value={t('admin.enforcement')} tone="amber" />
          </div>
        </div>
      ) : null}

      {tab === 'integrations' ? (
        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('admin.integrationStatus')} description={t('admin.integrationsDesc')} icon={Plug} />
          </div>
          <div className="divide-y divide-ink-700/60">
            {integrations.map((integration) => (
              <div key={integration.key} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                <span className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-lg border',
                  integration.connected ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200' : 'border-ink-500/60 bg-ink-700/40 text-mist-500',
                )}>
                  {integration.connected ? <CheckCircle2 className="size-4" /> : <CircleSlash className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-medium text-mist-200">{t(`admin.${integration.key}`)}</div>
                  <div className="text-[10.5px] text-mist-500">{integration.detail}</div>
                </div>
                <Badge tone={integration.connected ? 'emerald' : 'neutral'} dot>{integration.connected ? t('admin.connected') : t('admin.notConnected')}</Badge>
              </div>
            ))}
          </div>
          <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('admin.syncNote')}</div>
        </Card>
      ) : null}

      {tab === 'automationVisibility' ? (
        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
          <Card className="overflow-hidden">
            <div className="border-b border-ink-600/60 p-4">
              <CardHeader title={t('admin.automationVisibility')} description={t('automation.synapseLogicDesc')} icon={Workflow} />
            </div>
            <div className="divide-y divide-ink-700/60">
              {state.automations.map((automation) => (
                <div key={automation.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5">
                  <span className={cn('size-1.5 rounded-full', automation.status === 'active' ? 'bg-emerald-400' : automation.status === 'attention' ? 'bg-amber-400' : 'bg-mist-500')} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-medium text-mist-200">{loc(automation.name)}</div>
                    <div className="text-[9.5px] text-mist-500">{loc(automation.category)} · {loc(automation.trigger)}</div>
                  </div>
                  <StatusBadge status={automation.status} group="automation" label={t(`status.automation.${automation.status}`)} />
                </div>
              ))}
            </div>
            <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('automation.operatorNote')}</div>
          </Card>
          <Card className="p-4">
            <CardHeader title={t('admin.featureFlags')} description={t('admin.flagsDesc')} icon={ToggleLeft} />
            <div className="mt-2 divide-y divide-ink-700/60">
              {flags.map((flag) => (
                <Toggle
                  key={flag.id}
                  checked={enabled[flag.id]}
                  onChange={(value) => {
                    setEnabled((current) => ({ ...current, [flag.id]: value }))
                    toast(`${flag.label}: ${value ? t('admin.enabled') : t('admin.disabled')}`, 'default')
                  }}
                  label={flag.label}
                  description={flag.desc}
                />
              ))}
            </div>
            <InfoNote tone="neutral" icon={Sparkles} className="mt-2">{t('admin.disclaimer')}</InfoNote>
          </Card>
        </div>
      ) : null}

      {tab === 'systemActivity' ? (
        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('admin.systemActivity')} description={t('admin.systemActivityDesc')} icon={Activity} />
          </div>
          {systemEvents.length === 0 ? (
            <EmptyState icon={Activity} title={t('activity.noEvents')} description={t('activity.noEventsDesc')} />
          ) : (
            <div className="divide-y divide-ink-700/60">
              {systemEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-2 px-4 py-2.5">
                  <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', event.origin === 'ai' ? 'bg-violet-400' : event.origin === 'automation' ? 'bg-cyan-400' : 'bg-mist-500')} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] text-cyan-200/80">{event.action}</span>
                      <Badge tone="neutral" className="px-1 text-[8px] uppercase">{t(`status.origin.${event.origin}`)}</Badge>
                    </div>
                    <div className="mt-0.5 text-[10px] text-mist-500">{loc(event.targetLabel)} · {fmt.dateTime(event.at)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('admin.dataIsolationNote')}</div>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-mist-600">
        <span className="inline-flex items-center gap-1"><Database className="size-3" /> {t('admin.notAvailable')}</span>
        <Button size="sm" variant="ghost" onClick={() => toast(t('admin.disclaimer'), 'default')}>{t('settings.about')}</Button>
      </div>
    </div>
  )
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: 'amber' }) {
  return (
    <Card className="p-3">
      <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className={cn('mt-0.5 text-[12px] font-semibold', tone === 'amber' ? 'text-amber-300' : 'text-mist-200')}>{value}</div>
    </Card>
  )
}

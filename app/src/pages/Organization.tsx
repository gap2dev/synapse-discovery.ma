import { useState } from 'react'
import {
  Building2,
  Check,
  CheckCircle2,
  Crown,
  Mail,
  MapPin,
  Plus,
  ShieldCheck,
  UserRoundCog,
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
  EmptyState,
  Field,
  InfoNote,
  Input,
  Modal,
  SectionHeader,
  Select,
  Tabs,
  Toggle,
} from '@/components/ui'
import { cn } from '@/lib/utils'
import type { OrgRole } from '@/data/types'

const roles: OrgRole[] = ['owner', 'org-admin', 'project-director', 'project-admin', 'finance', 'reviewer', 'auditor']
const caps = ['view', 'create', 'edit', 'approve', 'export', 'administer'] as const
type Cap = (typeof caps)[number]

const matrix: Record<OrgRole, Record<Cap, boolean>> = {
  owner: { view: true, create: true, edit: true, approve: true, export: true, administer: true },
  'org-admin': { view: true, create: true, edit: true, approve: true, export: true, administer: true },
  'project-director': { view: true, create: true, edit: true, approve: true, export: true, administer: false },
  'project-admin': { view: true, create: true, edit: true, approve: false, export: true, administer: false },
  finance: { view: true, create: true, edit: true, approve: false, export: true, administer: false },
  reviewer: { view: true, create: false, edit: true, approve: false, export: false, administer: false },
  auditor: { view: true, create: false, edit: false, approve: false, export: true, administer: false },
}

type OrgTab = 'profile' | 'teams' | 'people' | 'roles' | 'settings' | 'departments'

export function OrganizationPage() {
  const { state, role, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [tab, setTab] = useState<OrgTab>('profile')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<OrgRole>('project-admin')

  const organization = state.organizations.find((org) => org.id === state.organizationId)
  const members = state.users.filter((user) => user.organizationId === state.organizationId)
  const teams = state.teams.filter((team) => team.organizationId === state.organizationId)
  const projects = state.projects.filter((project) => project.organizationId === state.organizationId)

  if (!organization) {
    return <Card><EmptyState icon={Building2} title={t('empty.noProject')} description={t('empty.noProjectDesc')} /></Card>
  }

  const saveSetting = (patch: Partial<typeof state.settings>) => {
    dispatch({ type: 'settings', patch })
    toast(t('organization.saved'), 'success')
  }

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Building2 className="size-3.5" /> {t('common.demo')} · {organization.kind === 'synapse' ? t('demo.demonstrationProject') : t('nav.organization')}</>}
        title={t('organization.title')}
        description={t('organization.description')}
        actions={<Badge tone="amber" dot>{t('demo.illustrative')}</Badge>}
      />

      <Tabs
        items={[
          { id: 'profile', label: t('organization.profile') },
          { id: 'teams', label: t('organization.teams'), count: teams.length },
          { id: 'people', label: t('organization.people'), count: members.length },
          { id: 'roles', label: t('organization.roles') },
          { id: 'departments', label: t('v2.departments.title') },
          { id: 'settings', label: t('organization.settings') },
        ]}
        value={tab}
        onChange={(id) => setTab(id as OrgTab)}
      />

      {tab === 'profile' ? (
        <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <Card className="p-4">
            <CardHeader title={organization.name} description={t('organization.orgProfileNote')} icon={Building2} />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <ReadField label={t('organization.orgName')} value={organization.name} />
              <ReadField label={t('organization.plan')} value={loc(organization.plan)} />
              <ReadField label={t('organization.location')} value={loc(organization.location)} />
              <ReadField label={t('organization.members')} value={String(members.length)} />
            </div>
            <div className="mt-4">
              <div className="mb-1.5 text-[9.5px] uppercase tracking-wider text-mist-600">{t('project.summary')}</div>
              <p className="text-[12px] leading-relaxed text-mist-400">
                {t('organization.description')} — {projects.length} {t('nav.projects').toLowerCase()} · {teams.length} {t('organization.teams').toLowerCase()}.
              </p>
            </div>
            <InfoNote tone="neutral" icon={ShieldCheck} className="mt-3">{t('demo.tenantSwitchNote')}</InfoNote>
          </Card>

          <Card className="p-4">
            <CardHeader title={t('organization.roleSwitcher')} description={t('organization.roleSwitcherDesc')} icon={UserRoundCog} />
            <div className="mt-3 space-y-1.5">
              {roles.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    dispatch({ type: 'role', role: item })
                    toast(`${t('organization.activeRole')}: ${t(`role.${item}`)}`, 'default')
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors',
                    role === item ? 'border-cyan-400/35 bg-cyan-400/[0.07]' : 'border-ink-600/60 hover:border-ink-500 hover:bg-ink-800/50',
                  )}
                >
                  {item === 'owner' ? <Crown className="size-3.5 text-amber-300" /> : <UserRoundCog className={cn('size-3.5', role === item ? 'text-cyan-200' : 'text-mist-500')} />}
                  <span className={cn('flex-1 text-[11.5px]', role === item ? 'text-cyan-100' : 'text-mist-300')}>{t(`role.${item}`)}</span>
                  {role === item ? <Check className="size-3.5 text-cyan-300" /> : null}
                </button>
              ))}
            </div>
            <InfoNote tone="amber" icon={ShieldCheck} className="mt-3">{t('organization.permissionNote')}</InfoNote>
          </Card>
        </div>
      ) : null}

      {tab === 'departments' ? (
        <div className="space-y-4">
          <div className="grid gap-4 xl:grid-cols-2">
            <Card className="p-4">
              <CardHeader title={t('v2.participants.title')} description={t('v2.participants.note')} icon={UserRoundCog} />
              <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {state.participants.filter((p) => p.organizationId === state.organizationId).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      dispatch({ type: 'participant', id: p.id })
                      toast(`${t('v2.participants.switch')}: ${p.name}`, 'default')
                    }}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors',
                      state.participantId === p.id ? 'border-cyan-400/35 bg-cyan-400/[0.07]' : 'border-ink-600/60 hover:border-ink-500 hover:bg-ink-800/50',
                    )}
                  >
                    <Avatar name={p.name} tone={p.tone} size="xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] text-mist-200">{p.name}</span>
                      <span className="block truncate text-[9.5px] text-mist-500">{t(`v2.participantType.${p.type}`)}</span>
                    </span>
                    {state.participantId === p.id ? <Check className="size-3.5 text-cyan-300" /> : null}
                  </button>
                ))}
              </div>
            </Card>
            <Card className="p-4">
              <CardHeader title={t('v2.departments.title')} description={t('v2.participants.effective')} icon={Building2} />
              <div className="mt-3 space-y-2">
                {state.departments.filter((d) => d.organizationId === state.organizationId).map((d) => {
                  const deptObjectives = state.objectives.filter((o) => o.departmentId === d.id)
                  const deptParticipantIds = new Set(d.participantIds)
                  const deptMods = state.workModifications.filter((m) => deptParticipantIds.has(m.affectedParticipantId))
                  return (
                    <div key={d.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-medium text-mist-200">{loc(d.name)}</span>
                        <span className="text-[9.5px] text-mist-500">{d.participantIds.length}</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-mist-500">{loc(d.focus)}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge tone="cyan">{deptObjectives.length} {t('v3.exec.objectives').toLowerCase()}</Badge>
                        <Badge tone={deptMods.some((m)=>m.status==='requested'||m.status==='under-review') ? 'amber' : 'neutral'}>
                          {deptMods.length} {t('v3.modifications.title').toLowerCase()}
                        </Badge>
                      </div>
                      {(deptObjectives.length > 0 || deptMods.length > 0) ? (
                        <div className="mt-2 space-y-1 text-[10px] text-mist-400">
                          {deptObjectives.slice(0,2).map((o) => <div key={o.id} className="truncate">• {loc(o.title)} <span className="text-mist-600">({t(`v3.objectiveStatus.${o.status}` as never)})</span></div>)}
                          {deptMods.slice(0,2).map((m) => <div key={m.id} className="truncate">• {loc(m.title)} <span className="text-mist-600">({t(`v3.modificationStatus.${m.status}` as never)})</span></div>)}
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'teams' ? (
        <div className="space-y-3">
          <Card className="p-4">
            <CardHeader title={t('organization.teamsTitle')} description={t('organization.teamsDesc')} icon={Users} />
          </Card>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {teams.map((team) => {
              const lead = state.users.find((user) => user.id === team.leadId)
              const teamMembers = team.memberIds.map((id) => state.users.find((user) => user.id === id)).filter(Boolean)
              return (
                <Card key={team.id} interactive className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[13px] font-semibold text-mist-100">{loc(team.name)}</h3>
                      <p className="mt-0.5 text-[11px] text-mist-500">{loc(team.focus)}</p>
                    </div>
                    <Badge tone="neutral">{t('organization.memberCount', { n: team.memberIds.length })}</Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    {lead ? <Avatar name={lead.name} tone={lead.tone} size="sm" /> : null}
                    <div className="min-w-0">
                      <div className="text-[9px] uppercase tracking-wider text-mist-600">{t('organization.lead')}</div>
                      <div className="truncate text-[11px] text-mist-300">{lead?.name ?? '—'}</div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {teamMembers.slice(0, 5).map((member) => member ? (
                      <span key={member.id} title={member.name}><Avatar name={member.name} tone={member.tone} size="xs" /></span>
                    ) : null)}
                    {team.memberIds.length > 5 ? <Badge tone="neutral">+{team.memberIds.length - 5}</Badge> : null}
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      ) : null}

      {tab === 'people' ? (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-600/60 p-4">
            <CardHeader title={t('organization.people')} description={organization.name} icon={Users} />
            <Button size="sm" variant="primary" icon={Plus} onClick={() => setInviteOpen(true)}>{t('organization.invite')}</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[11px]">
              <thead>
                <tr className="border-b border-ink-700/60 text-[9px] uppercase tracking-wider text-mist-500">
                  <th className="px-4 py-2 font-medium">{t('common.name')}</th>
                  <th className="px-2 py-2 font-medium">{t('organization.role')}</th>
                  <th className="px-2 py-2 font-medium">{t('common.email')}</th>
                  <th className="px-2 py-2 font-medium">{t('organization.teams')}</th>
                  <th className="px-4 py-2 font-medium">{t('organization.activeRole')}</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => {
                  const team = state.teams.find((item) => item.id === member.teamId)
                  return (
                    <tr key={member.id} className="border-b border-ink-700/40 last:border-0 hover:bg-ink-800/30">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <Avatar name={member.name} tone={member.tone} size="sm" />
                          <div>
                            <div className="flex items-center gap-1.5 font-medium text-mist-200">
                              {member.name}
                              {member.id === 'u-nadia' ? <Badge tone="cyan" className="px-1 text-[8px] uppercase">{t('organization.you')}</Badge> : null}
                            </div>
                            <div className="text-[9.5px] text-mist-500">{loc(member.title)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-mist-300">{t(`role.${member.role}`)}</td>
                      <td className="px-2 py-2.5 text-mist-400">{member.email}</td>
                      <td className="px-2 py-2.5 text-mist-400">{team ? loc(team.name) : '—'}</td>
                      <td className="px-4 py-2.5">
                        <Badge tone={member.role === role ? 'emerald' : 'neutral'} dot={member.role === role}>
                          {member.role === role ? t('organization.activeRole') : t('organization.statusActive')}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('organization.inviteNote')}</div>
        </Card>
      ) : null}

      {tab === 'roles' ? (
        <Card className="overflow-hidden">
          <div className="border-b border-ink-600/60 p-4">
            <CardHeader title={t('organization.roleMatrix')} description={t('organization.roleMatrixDesc')} icon={ShieldCheck} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[11px]">
              <thead>
                <tr className="border-b border-ink-700/60 text-[9px] uppercase tracking-wider text-mist-500">
                  <th className="px-4 py-2 font-medium">{t('organization.role')}</th>
                  {caps.map((cap) => (
                    <th key={cap} className="px-2 py-2 text-center font-medium">{t(`organization.${cap}`)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {roles.map((item) => (
                  <tr key={item} className={cn('border-b border-ink-700/40 last:border-0', role === item && 'bg-cyan-400/[0.04]')}>
                    <td className="px-4 py-2 font-medium text-mist-200">{t(`role.${item}`)}</td>
                    {caps.map((cap) => (
                      <td key={cap} className="px-2 py-2 text-center">
                        {matrix[item][cap]
                          ? <CheckCircle2 className="mx-auto size-3.5 text-emerald-300" />
                          : <span className="mx-auto block size-1 rounded-full bg-ink-500" />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">{t('organization.permissionNote')}</div>
        </Card>
      ) : null}

      {tab === 'settings' ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="p-4">
            <CardHeader title={t('organization.settingsTitle')} description={t('organization.settingsDesc')} icon={UserRoundCog} />
            <div className="mt-2 divide-y divide-ink-700/60">
              <Toggle
                checked={state.settings.notificationsEmail}
                onChange={(value) => saveSetting({ notificationsEmail: value })}
                label={t('organization.notifEmail')}
                description={t('settings.notifEmailDesc')}
              />
              <Toggle
                checked={state.settings.notificationsApprovals}
                onChange={(value) => saveSetting({ notificationsApprovals: value })}
                label={t('organization.notifApprovals')}
                description={t('settings.notifApprovalsDesc')}
              />
              <Toggle
                checked={state.settings.notificationsWeekly}
                onChange={(value) => saveSetting({ notificationsWeekly: value })}
                label={t('organization.notifWeekly')}
                description={t('settings.notifWeeklyDesc')}
              />
            </div>
            <div className="mt-3">
              <Field label={t('organization.weekStart')}>
                <Select value={state.settings.weekStart} onChange={(event) => saveSetting({ weekStart: event.target.value as 'monday' | 'sunday' })}>
                  <option value="monday">{t('organization.monday')}</option>
                  <option value="sunday">{t('organization.sunday')}</option>
                </Select>
              </Field>
            </div>
          </Card>
          <div className="space-y-3">
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-lg border border-amber-400/25 bg-amber-400/10 text-amber-200"><Crown className="size-4" /></span>
                <div>
                  <div className="text-[12.5px] font-semibold text-mist-100">{t('organization.activeRole')}</div>
                  <div className="text-[11px] text-mist-500">{t(`role.${role}`)}</div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {caps.map((cap) => (
                  <Badge key={cap} tone={matrix[role][cap] ? 'emerald' : 'neutral'} dot={matrix[role][cap]}>
                    {t(`organization.${cap}`)}
                  </Badge>
                ))}
              </div>
            </Card>
            <InfoNote tone="violet" icon={ShieldCheck}>{t('demo.tenantSwitchNote')}</InfoNote>
          </div>
        </div>
      ) : null}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={t('organization.inviteDialog')}
        subtitle={t('organization.inviteNote')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setInviteOpen(false)}>{t('common.cancel')}</Button>
            <Button
              variant="primary"
              icon={Mail}
              disabled={!inviteEmail.includes('@')}
              onClick={() => {
                toast(t('organization.inviteSent'), 'success')
                setInviteOpen(false)
                setInviteEmail('')
              }}
            >
              {t('organization.invite')}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label={t('organization.inviteEmail')} required>
            <Input type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="name@company.com" autoFocus />
          </Field>
          <Field label={t('organization.inviteRole')}>
            <Select value={inviteRole} onChange={(event) => setInviteRole(event.target.value as OrgRole)}>
              {roles.filter((item) => item !== 'owner').map((item) => (
                <option key={item} value={item}>{t(`role.${item}`)}</option>
              ))}
            </Select>
          </Field>
          <InfoNote tone="amber" icon={Mail}>{t('organization.inviteSent')}</InfoNote>
        </div>
      </Modal>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-700/60 pt-3 text-[10px] text-mist-600">
        <span className="inline-flex items-center gap-1"><MapPin className="size-3" /> {loc(organization.location)}</span>
        <span>{fmt.date(new Date().toISOString())}</span>
      </div>
    </div>
  )
}

function ReadField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 px-2.5 py-2">
      <div className="text-[8.5px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className="mt-0.5 truncate text-[12px] font-medium text-mist-200">{value}</div>
    </div>
  )
}

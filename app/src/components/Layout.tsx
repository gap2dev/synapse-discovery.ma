import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  ChevronsUpDown,
  CircleDot,
  Command,
  FileText,
  FolderKanban,
  HardHat,
  Languages,
  LayoutDashboard,
  ListChecks,
  Menu,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  UsersRound,
  Wallet,
  Workflow,
  X,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp, useOrgProjects, pendingApprovals } from '@/state/AppState'
import { useT } from '@/i18n'
import { Avatar, Badge, DemoBadge, IconButton } from './ui'
import { ThemeSwitcher } from './Theme'
import type { Lang } from '@/data/types'

interface NavItem {
  to: string
  key: string
  icon: LucideIcon
}

const navGroups: { key: string; items: NavItem[] }[] = [
  {
    key: 'overview',
    items: [
      { to: '/executive', key: 'executive', icon: LayoutDashboard },
      { to: '/portfolio', key: 'portfolio', icon: FolderKanban },
      { to: '/clients', key: 'clients', icon: Building2 },
      { to: '/mandates', key: 'mandates', icon: BriefcaseBusiness },
    ],
  },
  {
    key: 'operations',
    items: [
      { to: '/documents', key: 'documents', icon: FileText },
      { to: '/stakeholders', key: 'stakeholders', icon: Users },
      { to: '/workflows', key: 'workflows', icon: ListChecks },
      { to: '/approvals', key: 'approvals', icon: BadgeCheck },
      { to: '/field', key: 'field', icon: HardHat },
      { to: '/participants', key: 'participants', icon: UsersRound },
      { to: '/finance', key: 'finance', icon: Wallet },
    ],
  },
  {
    key: 'intelligence',
    items: [
      { to: '/ai', key: 'ai', icon: Sparkles },
      { to: '/automation', key: 'automation', icon: Workflow },
      { to: '/reports', key: 'reports', icon: Activity },
    ],
  },
  {
    key: 'governance',
    items: [
      { to: '/organization', key: 'organization', icon: Building2 },
      { to: '/administration', key: 'administration', icon: ShieldCheck },
      { to: '/settings', key: 'settings', icon: Settings },
    ],
  },
]

const routeTitles: { match: RegExp; key: string }[] = [
  { match: /^\/executive/, key: 'nav.executive' },
  { match: /^\/portfolio/, key: 'nav.portfolio' },
  { match: /^\/clients/, key: 'nav.clients' },
  { match: /^\/mandates/, key: 'nav.mandates' },
  { match: /^\/projects\//, key: 'nav.projects' },
  { match: /^\/documents/, key: 'nav.documents' },
  { match: /^\/stakeholders/, key: 'nav.stakeholders' },
  { match: /^\/workflows/, key: 'nav.workflows' },
  { match: /^\/approvals/, key: 'nav.approvals' },
  { match: /^\/field/, key: 'nav.field' },
  { match: /^\/participants/, key: 'nav.participants' },
  { match: /^\/finance/, key: 'nav.finance' },
  { match: /^\/ai/, key: 'nav.ai' },
  { match: /^\/automation/, key: 'nav.automation' },
  { match: /^\/reports/, key: 'nav.reports' },
  { match: /^\/organization/, key: 'nav.organization' },
  { match: /^\/administration/, key: 'nav.administration' },
  { match: /^\/settings/, key: 'nav.settings' },
]

export function AppLayout() {
  const { state, role } = useApp()
  const { t } = useT()
  const projects = useOrgProjects()
  const [mobileNav, setMobileNav] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    setMobileNav(false)
  }, [location.pathname])

  const org = state.organizations.find((o) => o.id === state.organizationId) ?? state.organizations[0]
  const currentUser = state.users.find((u) => u.organizationId === state.organizationId && u.role === role)
    ?? state.users.find((u) => u.organizationId === state.organizationId)
    ?? state.users[0]
  const activeProject = projects.find((p) => p.id === state.projectId) ?? projects[0]
  const pendingCount = pendingApprovals(state).length
  const unread = state.notifications.filter((n) => !n.read).length
  const inReview = state.documents.filter((d) => d.organizationId === org.id && d.status === 'in-review').length

  const counts: Record<string, number> = {
    approvals: pendingCount,
    documents: inReview,
  }

  return (
    <div className="min-h-screen bg-ink-900 text-mist-200">
      <div className="pointer-events-none fixed inset-0 aurora" aria-hidden />
      <div className="pointer-events-none fixed inset-0 grid-backdrop opacity-[0.35]" aria-hidden />

      {/* Sidebar (desktop) */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-ink-600/70 bg-ink-950/85 backdrop-blur-xl lg:flex">
        <SidebarContent
          org={org}
          currentUser={currentUser}
          counts={counts}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      </aside>

      {/* Sidebar (mobile) */}
      <AnimatePresence>
        {mobileNav ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNav(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-[270px] flex-col border-r border-ink-600/70 bg-ink-950"
            >
              <div className="flex justify-end p-2">
                <IconButton icon={X} label={t('common.close')} onClick={() => setMobileNav(false)} />
              </div>
              <SidebarContent
                org={org}
                currentUser={currentUser}
                counts={counts}
                onOpenPalette={() => {
                  setMobileNav(false)
                  setPaletteOpen(true)
                }}
              />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="relative lg:pl-[248px]">
        <header className="no-print sticky top-0 z-20 border-b border-ink-600/60 bg-ink-900/80 backdrop-blur-xl">
          <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
            <IconButton icon={Menu} label="Menu" onClick={() => setMobileNav(true)} className="lg:hidden" />

            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <span className="text-[12px] text-mist-500">{org.name}</span>
              <span className="text-mist-600">/</span>
              <span className="truncate text-[12.5px] font-medium text-mist-200">
                {t(routeTitles.find((r) => r.match.test(location.pathname))?.key ?? 'nav.executive')}
              </span>
            </div>

            <div className="ml-auto flex items-center gap-1.5">
              <ProjectQuickSwitch activeProjectId={activeProject?.id} />
              <button
                onClick={() => setPaletteOpen(true)}
                className="hidden items-center gap-2 rounded-lg border border-ink-500/70 bg-ink-800/60 px-2.5 py-1.5 text-[12px] text-mist-400 transition-colors hover:border-ink-400 hover:text-mist-200 md:flex"
              >
                <Search className="size-3.5" />
                <span className="w-28 text-left">{t('common.search')}</span>
                <kbd className="rounded border border-ink-500/70 bg-ink-900 px-1 py-px text-[10px] text-mist-500">⌘K</kbd>
              </button>
              <IconButton icon={Search} label={t('common.search')} onClick={() => setPaletteOpen(true)} className="md:hidden" />
              <LanguageToggle />
              <ThemeSwitcher compact className="hidden lg:flex" />
              <NotificationBell unread={unread} />
              <UserMenu name={currentUser.name} role={role} tone={currentUser.tone} />
            </div>
          </div>
          <DemoBanner />
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-3 pb-14 pt-5 sm:px-5 lg:px-7">
          <Outlet />
        </main>
        <footer className="no-print border-t border-ink-700/60 px-5 py-4 text-[11px] text-mist-600">
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-2">
            <span>{t('app.footer')} · {t('app.prototype')}</span>
            <span className="flex items-center gap-2">
              <CircleDot className="size-3 text-amber-300/80" />
              {t('demo.noBackend')} · v1.0
            </span>
          </div>
        </footer>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}

/* ── Sidebar ──────────────────────────────────────────────────────── */

function SidebarContent({
  org,
  currentUser,
  counts,
  onOpenPalette,
}: {
  org: { id: string; name: string; shortName: string; kind: string; accent: string }
  currentUser: { name: string; tone: string }
  counts: Record<string, number>
  onOpenPalette: () => void
}) {
  const { t, loc } = useT()
  const { state } = useApp()
  const navigate = useNavigate()
  const orgs = state.organizations

  return (
    <>
      <div className="flex items-center gap-2.5 px-4 pb-4 pt-5">
        <Link to="/executive" className="group flex items-center gap-2.5">
          <SynapseMark />
          <div className="leading-tight">
            <div className="font-display text-[15px] font-semibold tracking-tight text-mist-100 group-hover:text-white">
              Synapse<span className="text-cyan-300">OS</span>
            </div>
            <div className="text-[9.5px] uppercase tracking-[0.18em] text-mist-500">{t('app.subtitle')}</div>
          </div>
        </Link>
      </div>

      <div className="px-3">
        <OrgSwitcher org={org} orgs={orgs} />
      </div>

      <button
        onClick={onOpenPalette}
        className="mx-3 mt-2 flex items-center gap-2 rounded-lg border border-ink-600/70 bg-ink-850/60 px-2.5 py-2 text-[12px] text-mist-500 transition-colors hover:border-ink-500 hover:text-mist-300"
      >
        <Search className="size-3.5" />
        <span className="flex-1 text-left">{t('common.search')}</span>
        <kbd className="rounded border border-ink-600 px-1 text-[10px]">⌘K</kbd>
      </button>

      <nav className="mt-4 flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.key}>
            <div className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-600">
              {t(`nav.group.${group.key}`)}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const count = counts[item.key]
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-2.5 rounded-lg px-2 py-[7px] text-[12.5px] transition-colors',
                        isActive
                          ? 'bg-cyan-400/[0.09] text-cyan-100 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.18)]'
                          : 'text-mist-400 hover:bg-ink-800/80 hover:text-mist-100',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={cn('size-4 shrink-0', isActive ? 'text-cyan-300' : 'text-mist-500 group-hover:text-mist-300')} strokeWidth={1.7} />
                        <span className="flex-1 truncate">{t(`nav.${item.key}`)}</span>
                        {count ? (
                          <span className={cn('rounded px-1 text-[10px] font-semibold leading-4', isActive ? 'bg-cyan-400/20 text-cyan-100' : 'bg-ink-600/80 text-mist-400')}>
                            {count}
                          </span>
                        ) : null}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-ink-700/70 p-3">
        <div className="rounded-lg border border-amber-400/20 bg-amber-400/[0.05] p-2.5">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-amber-200/90">
            <Sparkles className="size-3" /> {t('app.prototype')}
          </div>
          <p className="mt-1 text-[10.5px] leading-relaxed text-mist-500">{t('demo.banner')}</p>
        </div>
        <button
          onClick={() => navigate('/settings')}
          className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-ink-800/70"
        >
          <Avatar name={currentUser.name} tone={currentUser.tone} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11.5px] font-medium text-mist-200">{currentUser.name}</div>
            <div className="truncate text-[10px] text-mist-500">{loc({ en: 'Organization owner', fr: 'Propriétaire de l’organisation' })}</div>
          </div>
          <Settings className="size-3.5 text-mist-600" />
        </button>
        <p className="mt-2 px-2 text-[9.5px] text-mist-600">v1.0 · {loc({ en: 'Illustrative data', fr: 'Données illustratives' })}</p>
      </div>
    </>
  )
}

function SynapseMark() {
  return (
    <span className="relative grid size-9 place-items-center rounded-xl border border-cyan-400/30 bg-ink-800 shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)]">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
        <path d="M4 16.5 9 11.5l3.5 3.5L20 6.5" stroke="url(#g1)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="11.5" r="1.6" fill="#22D3EE" />
        <circle cx="12.5" cy="15" r="1.3" fill="#3B82F6" />
        <circle cx="20" cy="6.5" r="1.8" fill="#22D3EE" />
        <defs>
          <linearGradient id="g1" x1="4" y1="16" x2="20" y2="6">
            <stop stopColor="#3B82F6" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  )
}

function OrgSwitcher({
  org,
  orgs,
}: {
  org: { id: string; name: string; kind: string; accent: string }
  orgs: { id: string; name: string; shortName: string; kind: string; plan: { en: string; fr: string }; accent: string }[]
}) {
  const { t, loc } = useT()
  const { dispatch, toast } = useApp()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2 rounded-lg border border-ink-600/80 bg-ink-850/70 px-2.5 py-2 text-left transition-colors hover:border-ink-500 hover:bg-ink-800/80"
      >
        <span
          className="grid size-7 shrink-0 place-items-center rounded-md text-[10px] font-bold"
          style={{ backgroundColor: `${org.accent}1f`, color: org.accent }}
        >
          {org.name.slice(0, 2).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-medium text-mist-100">{org.name}</span>
          <span className="block truncate text-[10px] text-mist-500">
            {org.kind === 'synapse' ? loc({ en: 'Source organization', fr: 'Organisation source' }) : loc({ en: 'Demo tenant', fr: 'Tenant de démonstration' })}
          </span>
        </span>
        <ChevronsUpDown className="size-3.5 text-mist-500" />
      </button>
      <AnimatePresence>
        {open ? (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-ink-500/80 bg-ink-850 p-1.5 shadow-2xl"
            >
              <div className="px-2 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-mist-600">
                {loc({ en: 'Organizations', fr: 'Organisations' })}
              </div>
              {orgs.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setOpen(false)
                    dispatch({ type: 'organization', id: item.id })
                    toast(t('toast.orgChanged'))
                    navigate('/executive')
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-ink-700/70"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded text-[9px] font-bold" style={{ backgroundColor: `${item.accent}22`, color: item.accent }}>
                    {item.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] text-mist-200">{item.name}</span>
                    <span className="block truncate text-[9.5px] text-mist-500">{loc(item.plan)}</span>
                  </span>
                  {item.id === org.id ? <Check className="size-3.5 text-cyan-300" /> : null}
                </button>
              ))}
              <div className="mt-1 border-t border-ink-600/70 px-2 py-2 text-[9.5px] leading-relaxed text-mist-600">
                {t('demo.tenantSwitchNote')}
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/* ── Topbar controls ─────────────────────────────────────────────── */

function DemoBanner() {
  const { t } = useT()
  return (
    <div className="flex items-center gap-2 border-t border-cyan-400/10 bg-cyan-400/[0.045] px-3 py-1.5 text-[10.5px] text-cyan-100/80 sm:px-5">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-cyan-300 opacity-60" />
        <span className="relative inline-flex size-1.5 rounded-full bg-cyan-300" />
      </span>
      <span className="truncate">{t('demo.banner')}</span>
      <span className="ml-auto hidden shrink-0 items-center gap-1.5 sm:flex">
        <Badge tone="violet" className="normal-case">{t('demo.simulated')}</Badge>
        <Badge tone="amber" className="normal-case">{t('common.illustrativeData')}</Badge>
      </span>
    </div>
  )
}

function ProjectQuickSwitch({ activeProjectId }: { activeProjectId?: string }) {
  const { dispatch } = useApp()
  const projects = useOrgProjects()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const active = projects.find((p) => p.id === activeProjectId)

  if (!active) return null

  return (
    <div className="relative hidden sm:block">
      <button
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-lg border border-ink-600/70 bg-ink-800/50 px-2.5 py-1.5 text-[11.5px] text-mist-300 hover:border-ink-500 hover:text-mist-100"
      >
        <span className="size-1.5 rounded-full" style={{ backgroundColor: active.accent }} />
        <span className="max-w-[140px] truncate">{active.name}</span>
        <ChevronDown className="size-3 text-mist-500" />
      </button>
      <AnimatePresence>
        {open ? (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute right-0 top-full z-50 mt-1.5 w-64 overflow-hidden rounded-xl border border-ink-500/80 bg-ink-850 p-1.5 shadow-2xl"
            >
              {projects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => {
                    setOpen(false)
                    dispatch({ type: 'project', id: project.id })
                    navigate(`/projects/${project.id}`)
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-ink-700/70"
                >
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: project.accent }} />
                  <span className="flex-1 truncate text-[11.5px] text-mist-200">{project.name}</span>
                  {project.demonstration ? <span className="text-[9px] uppercase tracking-wide text-violet-300/80">demo</span> : null}
                  {project.id === active.id ? <Check className="size-3.5 text-cyan-300" /> : null}
                </button>
              ))}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function LanguageToggle() {
  const { state, dispatch, toast } = useApp()
  const { t } = useT()
  const change = (lang: Lang) => {
    if (lang === state.lang) return
    dispatch({ type: 'lang', lang })
    toast(t('toast.langChanged'))
  }
  return (
    <div className="flex items-center rounded-lg border border-ink-500/70 bg-ink-800/50 p-0.5" role="group" aria-label={t('common.language')}>
      <Languages className="mx-1 size-3.5 text-mist-500" />
      {(['en', 'fr'] as Lang[]).map((lang) => (
        <button
          key={lang}
          onClick={() => change(lang)}
          aria-pressed={state.lang === lang}
          className={cn(
            'rounded px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide transition-colors',
            state.lang === lang ? 'bg-cyan-400/15 text-cyan-200' : 'text-mist-500 hover:text-mist-300',
          )}
        >
          {lang}
        </button>
      ))}
    </div>
  )
}

function NotificationBell({ unread }: { unread: number }) {
  const { state, dispatch } = useApp()
  const { t, loc, fmt } = useT()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const notifications = state.notifications.slice(0, 8)
  const typeLabel: Record<string, string> = {
    approval: t('nav.approvals'),
    document: t('nav.documents'),
    overdue: t('common.overdue'),
    milestone: t('common.milestone'),
    ai: t('nav.ai'),
    automation: t('nav.automation'),
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex size-9 items-center justify-center rounded-lg text-mist-400 hover:bg-ink-700/70 hover:text-mist-100"
        aria-label={t('notif.title')}
      >
        <Bell className="size-4" strokeWidth={1.8} />
        {unread > 0 ? (
          <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-cyan-400 px-1 text-[9px] font-bold leading-4 text-ink-950">
            {unread}
          </span>
        ) : null}
      </button>
      <AnimatePresence>
        {open ? (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute right-0 top-full z-50 mt-2 w-[340px] overflow-hidden rounded-xl border border-ink-500/80 bg-ink-850 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ink-600/70 px-3 py-2.5">
                <div className="text-[12px] font-semibold text-mist-100">{t('notif.title')}</div>
                <button
                  onClick={() => dispatch({ type: 'notifications-read-all' })}
                  className="text-[10.5px] text-cyan-300 hover:text-cyan-200"
                >
                  {t('notif.markAll')}
                </button>
              </div>
              <div className="max-h-[380px] overflow-y-auto">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    onClick={() => {
                      dispatch({ type: 'notification-read', id: notification.id })
                      setOpen(false)
                      if (notification.href) navigate(notification.href)
                    }}
                    className="flex w-full gap-2.5 border-b border-ink-700/50 px-3 py-2.5 text-left last:border-0 hover:bg-ink-800/70"
                  >
                    <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', notification.read ? 'bg-ink-500' : 'bg-cyan-300')} />
                    <span className="min-w-0 flex-1">
                      <span className={cn('block text-[11.5px] leading-snug', notification.read ? 'text-mist-400' : 'text-mist-100')}>
                        {loc(notification.title)}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-[9.5px] text-mist-600">
                        <span className="uppercase tracking-wide">{typeLabel[notification.type] ?? notification.type}</span>
                        <span>·</span>
                        <span>{fmt.relative(notification.at)}</span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  setOpen(false)
                  navigate('/approvals')
                }}
                className="block w-full border-t border-ink-600/70 px-3 py-2 text-center text-[10.5px] text-mist-400 hover:bg-ink-800/70 hover:text-mist-200"
              >
                {t('notif.viewAll')}
              </button>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function UserMenu({ name, role, tone }: { name: string; role: string; tone: string }) {
  const { t } = useT()
  const { resetDemo } = useApp()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  return (
    <div className="relative">
      <button onClick={() => setOpen((value) => !value)} className="ml-0.5 rounded-full ring-1 ring-transparent hover:ring-cyan-400/40" aria-label={t('common.profile')}>
        <Avatar name={name} tone={tone} size="md" />
      </button>
      <AnimatePresence>
        {open ? (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-ink-500/80 bg-ink-850 shadow-2xl"
            >
              <div className="border-b border-ink-600/70 px-3 py-3">
                <div className="text-[12.5px] font-medium text-mist-100">{name}</div>
                <div className="mt-0.5 text-[10.5px] text-mist-500">{t(`role.${role}`)}</div>
                <div className="mt-2 flex items-center gap-1.5">
                  <DemoBadge label={t('demo.demo')} tone="violet" />
                  <Badge tone="neutral">UI-only</Badge>
                </div>
              </div>
              <div className="p-1.5">
                <button onClick={() => { setOpen(false); navigate('/organization') }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11.5px] text-mist-300 hover:bg-ink-700/70">
                  <Building2 className="size-3.5" /> {t('nav.organization')}
                </button>
                <button onClick={() => { setOpen(false); navigate('/settings') }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11.5px] text-mist-300 hover:bg-ink-700/70">
                  <Settings className="size-3.5" /> {t('nav.settings')}
                </button>
                <button
                  onClick={() => {
                    setOpen(false)
                    resetDemo()
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11.5px] text-amber-200/90 hover:bg-amber-400/10"
                >
                  <RotateCcw className="size-3.5" /> {t('common.resetDemo')}
                </button>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/* ── Command palette ─────────────────────────────────────────────── */

interface PaletteItem {
  id: string
  label: string
  hint: string
  group: string
  to: string
  icon: LucideIcon
}

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useApp()
  const { t, loc } = useT()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const items = useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = navGroups.flatMap((group) =>
      group.items.map((item) => ({
        id: `page-${item.to}`,
        label: t(`nav.${item.key}`),
        hint: t(`nav.group.${group.key}`),
        group: t('command.pages'),
        to: item.to,
        icon: item.icon,
      })),
    )
    const projects: PaletteItem[] = state.projects
      .filter((p) => p.organizationId === state.organizationId)
      .map((p) => ({
        id: `project-${p.id}`,
        label: p.name,
        hint: `${p.code} · ${loc(p.location)}`,
        group: t('command.projects'),
        to: `/projects/${p.id}`,
        icon: FolderKanban,
      }))
    const clients: PaletteItem[] = state.clients
      .filter((c) => c.organizationId === state.organizationId)
      .map((c) => ({
        id: `client-${c.id}`,
        label: c.name,
        hint: loc(c.sector),
        group: t('command.clients'),
        to: `/clients/${c.id}`,
        icon: Building2,
      }))
    const mandates: PaletteItem[] = state.mandates
      .filter((m) => m.organizationId === state.organizationId)
      .map((m) => ({
        id: `mandate-${m.id}`,
        label: loc(m.title),
        hint: `${m.code} · ${state.clients.find((c) => c.id === m.clientId)?.name ?? ''}`,
        group: t('command.mandates'),
        to: `/mandates/${m.id}`,
        icon: BriefcaseBusiness,
      }))
    const documents: PaletteItem[] = state.documents
      .filter((d) => d.organizationId === state.organizationId)
      .slice(0, 12)
      .map((d) => ({
        id: `document-${d.id}`,
        label: loc(d.title),
        hint: t(`docCategory.${d.category}`),
        group: t('command.documents'),
        to: `/documents?focus=${d.id}`,
        icon: FileText,
      }))
    const people: PaletteItem[] = state.users
      .filter((u) => u.organizationId === state.organizationId)
      .map((u) => ({
        id: `user-${u.id}`,
        label: u.name,
        hint: loc(u.title),
        group: t('command.people'),
        to: '/organization',
        icon: Users,
      }))
    return [...pages, ...projects, ...clients, ...mandates, ...documents, ...people]
  }, [state, t, loc])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items.filter((item) => item.group !== t('command.people')).slice(0, 18)
    return items.filter((item) => `${item.label} ${item.hint} ${item.group}`.toLowerCase().includes(term)).slice(0, 24)
  }, [items, query, t])

  const grouped = useMemo(() => {
    const map = new Map<string, PaletteItem[]>()
    for (const item of filtered) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return [...map.entries()]
  }, [filtered])

  useEffect(() => {
    setIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setIndex((current) => (filtered.length ? (current + 1) % filtered.length : 0))
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setIndex((current) => (filtered.length ? (current - 1 + filtered.length) % filtered.length : 0))
      }
      if (event.key === 'Enter' && filtered[index]) {
        event.preventDefault()
        navigate(filtered[index].to)
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, filtered, index, navigate, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-ink-950/85 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            className="surface-raised relative w-full max-w-xl overflow-hidden rounded-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-ink-600/70 px-4 py-3">
              <Search className="size-4 text-mist-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('command.placeholder')}
                className="h-7 flex-1 bg-transparent text-[13px] text-mist-100 placeholder:text-mist-500 focus:outline-none"
              />
              <kbd className="rounded border border-ink-500/70 bg-ink-800 px-1.5 py-0.5 text-[10px] text-mist-500">Esc</kbd>
            </div>
            <div className="max-h-[52vh] overflow-y-auto p-1.5">
              {grouped.length === 0 ? (
                <div className="px-3 py-8 text-center text-[12px] text-mist-500">{t('command.noResults')}</div>
              ) : (
                grouped.map(([group, groupItems]) => (
                  <div key={group} className="mb-1">
                    <div className="px-2 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-mist-600">{group}</div>
                    {groupItems.map((item) => {
                      const Icon = item.icon
                      const active = filtered.indexOf(item) === index
                      return (
                        <button
                          key={item.id}
                          onMouseEnter={() => setIndex(filtered.indexOf(item))}
                          onClick={() => {
                            navigate(item.to)
                            onClose()
                          }}
                          className={cn(
                            'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left',
                            active ? 'bg-cyan-400/10 text-cyan-100' : 'text-mist-300 hover:bg-ink-800/70',
                          )}
                        >
                          <Icon className={cn('size-4', active ? 'text-cyan-300' : 'text-mist-500')} strokeWidth={1.7} />
                          <span className="min-w-0 flex-1 truncate text-[12px]">{item.label}</span>
                          <span className="max-w-[45%] truncate text-[10px] text-mist-600">{item.hint}</span>
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center gap-3 border-t border-ink-600/70 px-3 py-2 text-[10px] text-mist-600">
              <span className="flex items-center gap-1"><Command className="size-3" />K</span>
              <span>{t('command.hint')}</span>
              <button onClick={onClose} className="ml-auto text-mist-500 hover:text-mist-300">{t('common.close')}</button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}

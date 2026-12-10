# Implementation Plan — Synapse OS Prototype

**Version:** 1.0 · 09 Dec 2026
**Scope:** Interactive CEO-validation prototype, not production.

---

## 1. Strategy

Build the **complete application shell and the full CEO journey first**, then deepen modules.
Every screen must be reachable, interactive and bilingual. Depth is prioritised in this order:

1. Executive Overview
2. Portfolio + project switching
3. Yasmina Garden workspace (overview, planning, documents, registers, workflows)
4. Approvals + AI Workspace + Automation
5. Reports/audit, organization, administration

## 2. Phases and milestones

| Phase | Work | Milestone | Status |
|---|---|---|---|
| P0 Discovery | Inspect sources, classify, register gaps | Discovery report | Done |
| P1 Product | Modules, roles, journeys, requirements | PRD baseline | Done |
| P2 Plan | Stack, structure, acceptance criteria | This plan | Done |
| P3 Design | Tokens, shell, components, localization | Design system | Done |
| P4.1 Foundation | Vite/TS/Tailwind, tokens, i18n, state, routing | Shell renders | Done |
| P4.2 Data | Types, seed data, derived selectors | 4 projects seeded | Done |
| P4.3 Core UI | UI kit, layout, executive, portfolio | Navigation works | Done |
| P4.4 Workspace | 9 project tabs, interactions | Yasmina journey | Done |
| P4.5 Intelligence | AI workspace, automation, reports | Simulated flows | Done |
| P4.6 Organization | Org, admin, settings, tenant demo | Full surface | Done |
| P5 Validation | Build, routes, i18n, responsive, interactions | QA report | Done |
| P6 Presentation | Demo script, limitations, decisions | CEO pack | Done |

## 3. Technical decisions

| Decision | Rationale |
|---|---|
| React 18 + Vite + TS | Requested baseline; fast; minimal ceremony |
| Tailwind v4 (CSS-first) | Design tokens directly in CSS; no config file drift |
| Context + reducer + localStorage | One store, typed actions, easy API swap later |
| React Router with nested project routes | Real deep links; demonstrates workspace structure |
| Recharts | Declarative, theme-able, small enough |
| Framer Motion (sparingly) | Page/overlay transitions, respecting `prefers-reduced-motion` |
| Custom i18n | Typed keys, zero dependency, easy to extend |
| Vendored Node toolchain | Host has no Node; nothing installed system-wide |
| No backend | Prototype goal; service layer interfaces documented for later |

### 3.1 Application structure

```
app/src
├── components/
│   ├── layout/      AppShell, Sidebar, Topbar, CommandPalette, OrgSwitcher, Notifications
│   ├── ui/          Button, Card, Badge, Stat, Progress, Modal/Drawer, Table, Tabs, ...
│   └── charts/      Portfolio/health charts
├── data/            types.ts, seed.ts
├── features/        (cross-page domain widgets)
├── i18n/            index.tsx, en.ts, fr.ts
├── lib/             format, cn, ai simulation, report generation
├── pages/
│   ├── project/     Overview, Planning, Documents, Stakeholders, Financials, Registers,
│   │                Workflows, Activity, Reports
│   └── *.tsx        Executive, Portfolio, Documents, Stakeholders, Workflows, AI,
│                    Automations, Approvals, Reports, Organization, Administration
├── state/           AppState (reducer, selectors, persistence)
└── App.tsx, main.tsx
```

### 3.2 State model (prototype)

`AppState` holds the seeded dataset plus transient UI state. Actions:

```
SET_LANG · SET_ORG · SET_PROJECT · UPDATE_TASK · ASSIGN_TASK
COMPLETE_CHECKLIST_ITEM · CREATE_ACTION · UPDATE_ACTION
UPDATE_DOCUMENT_STATUS · APPROVE_ITEM · REJECT_ITEM
MARK_NOTIFICATION_READ · ACCEPT_AI_SUGGESTION · DISMISS_AI_SUGGESTION
ADD_AUDIT_EVENT · RESET_DEMO · TOGGLE_SIDEBAR
```

Reducer is pure. Persistence writes a versioned slice to `localStorage`
(`synapse-os-demo-v1`). Mutations append audit events.

### 3.3 Service abstraction

`src/services/api.ts` defines the future boundary (`getPortfolio`, `updateTask`, ...). The
prototype implements it against local state; production swaps in HTTP. Documented in the
architecture file.

## 4. Dependencies

| Dependency | Why | Risk |
|---|---|---|
| Brochure / checklist image (missing) | Project-specific fidelity | Medium — mitigated by labels |
| CEO approval authority | Approval UX correctness | Low for prototype |
| Financial scope | Financial tab depth | Low — illustrative only |
| Document taxonomy | Categories | Low — proposed taxonomy used |

## 5. Risks & mitigation

| Risk | Mitigation |
|---|---|
| Inconsistent design across modules | Single UI kit + tokens; no ad-hoc styles |
| Dead links in demo | Route audit + QA checklist |
| Translation gaps | Typed dictionary; final sweep both locales |
| Overclaiming | Persistent demo/illustrative/simulated badges |
| Demo data resets unexpectedly | Versioned localStorage + reset control |
| Slow first render | Route-level lazy loading of heavy pages |

## 6. Prototype acceptance criteria

- [x] Clean `tsc` + Vite production build.
- [x] All routes render; sidebar/project tabs deep-link.
- [x] 12-step CEO journey passes.
- [x] Complete EN + FR, persistent, locale-aware formatting.
- [x] Mutations persist and propagate to portfolio/executive.
- [x] Illustrative/simulated labels present on finance, AI, automation, progress.
- [x] Responsive 390/768/1024/1440.
- [x] No secrets, no runtime network calls.

## 7. Post-prototype roadmap (production)

1. **Foundation** — repo, CI, auth, org membership, PostgreSQL, RLS, audit, storage.
2. **Project core** — portfolio, workspace, teams, phases, actions, dashboard.
3. **Document/workflow MVP** — upload/versioning, taxonomy, checklist runs, alerts, human
   validation.
4. **Reporting/pilot** — reports, exports, notifications, backup/restore, UAT.
5. **AI assistance** — gateway, extraction, summaries, evaluations.
6. **Full modules** — financial coordination, external collaboration, integrations.
7. **Commercial readiness** — onboarding, plans, metering, billing, compliance.

## 8. Delivery conventions

- Conventional, descriptive file names; one concern per file.
- Components never reach into seed data directly; they use state selectors.
- All strings through `t()`. All dates/numbers through `lib/format`.
- Demo-only affordances carry `<DemoBadge>` or explanatory text.

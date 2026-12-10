# Synapse V2 — Feature Preservation Matrix

**Date:** 10 December 2026
**Purpose:** prove that V2 evolves the existing Synapse OS prototype rather than replacing it.
**Status:** completed **before** any V2 application code was modified. Implementation status update (10 December 2026): V2 code is implemented and verified (typecheck clean, production build passes, route sweep with no console errors). See `SYNAPSE_V2_IMPLEMENTATION_REPORT.md`, `SYNAPSE_V2_TEST_REPORT.md`, `SYNAPSE_V2_DEMO_GUIDE.md`.

## 1. Inspection basis

Read-only inspection of the whole `app/src` tree, all seed files, the router, reducer, type model, i18n, UI kit, and the workspace's audit/architecture/readiness/implementation/AI documents:

- `SYNAPSE_PHASE_1_AUDIT.md`, `SYNAPSE_PHASE_2_DEMO_READINESS.md`, `SYNAPSE_PHASE_3_ARCHITECTURE.md`
- `05-delivery/IMPLEMENTATION_PLAN.md`, `07-ai/AI_AND_AUTOMATION_SPEC.md`
- `01-business-analysis/PRODUCT_REQUIREMENTS.md`, `03-architecture/TECHNICAL_ARCHITECTURE.md`, `04-design/DESIGN_SYSTEM.md`
- `SYNAPSE_COMPLETE_APP_CONTENT_EXPLANATION.md` (complete content inventory)

**Verified V1 facts:** 15 pages + client/mandate profiles + project detail; 8 reusable feature components; 26 reducer events; 24 top-level state collections; 7 internal roles; `localStorage['synapse-os-demo-v1']`; zero network calls; all integrations `connected: false`; AI and automation are deterministic/scripted and explicitly labelled.

**Key constraint from the assignment:** no V2 specification file exists in the workspace. The V2 requirements in the owner's brief are the sole authoritative definition. Nothing below invents an unstated business rule.

**Classification:** **P** = PRESERVE AS-IS · **E** = EXTEND (keep foundation, add capability) · **N** = ADD NEW (no V1 entity/workflow exists).

---

## 2. V1 module → V2 requirement matrix

| V1 module (all retained) | Current V1 capability | V2 requirement affected | Class | V2 action (additive) |
|---|---|---|---|---|
| Executive Dashboard | 6 KPIs, health, alerts, approvals, allocation pie, audit feed | B, C, D, E, F | **E** | Add AI executive summary; KPIs for open field reports, unverified work, payment requests, reminders, escalations; participant-scoped view. Keep every existing card. |
| Portfolio | Filters, grid/table, 4 projects, 7 tenants view via switcher | A, D | **E** | Add "assigned to me / my site visits" filter and field-report counts per project. |
| Clients | Directory + profile with relationship chain, mandates, deliverables | D, C | **E** | Add client-participant dashboard entry and links to field reports/payment requests. |
| Mandates | Directory + profile with objectives, scope, exclusions, decisions | C, D | **E** | Add links from mandate projects to field reports/participants. Semantics unchanged. |
| Project Management | 10 tabs, header KPIs, New action / Generate report / AI workspace | A, C, D, E | **E** | Keep all 10 tabs; add entry links to Field Reports, Participants and Payment Requests workspaces; registers gain issue creation, verification and authorised closure; activity gains verification/notification/escalation events. |
| Documents | Metadata library, versions, review states, simulated upload | A, C, E | **E** | Add evidence/photo attachment semantics and invoice supporting-document links. Keep search, filters, version history and all disclaimers. |
| Stakeholders | Directory, coordination map, responsibilities, communications | D | **E** | Add participant registry concepts (departments, memberships, new participant types) and per-participant dashboard links. |
| Workflows | 3 templates, dated runs, checklist toggling, completion gating | A, C, F | **E** | Add Daily Site Report template pattern, verification step, notification on completion. Keep existing templates and run history. |
| Approvals | Document/decision queue, two-step approve/reject with comment, audit | C, E | **E** | Add payment-request and field-verification approval kinds with missing-documentation blocking and notifications. Keep existing queue and behaviour. |
| AI Workspace | 6 deterministic tasks, findings/suggestions/sources, accept/dismiss | B, C | **E** | Add report interpretation, issue classification, duplicate detection, department/responsible-party recommendation, portfolio executive summary, operational report drafting. Reuse simulated-progress UX and labelling. Keep all 6 existing tasks. |
| Automation | 6 automations, run simulation, run history/detail, honest "no n8n" notes | F | **E** | Add triggers tied to new events and an escalation-history timeline. Keep all 6 automations and the simulation UX. |
| Reports & Audit | 4 report types, JSON export, print, audit filter/export | A, B, C, F | **E** | Add a field-operations report and a payment-coordination report; include new audit event types. Keep existing report types and audit table. |
| Organization | Profile, teams, people, CEO role switcher, capability matrix, settings | D | **E** | Add Departments tab, participant-type field, org/project membership editor, effective-permission preview. Keep role switcher and production-enforcement disclaimer. |
| Administration | Platform stats, tenant table, integrations all `connected:false`, feature flags | D, F | **E** | Add feature-flag entries for new modules and audit visibility. Do **not** mark integrations connected. |
| Settings | Language, week start, theme, notification preferences, reset demo | D, F | **E** | Add event notification preferences and reminder lead-time. Keep language/theme/reset and "no analytics/external calls" notes. |

---

## 3. Requirement-by-requirement gap classification

| Req | What V1 already satisfies (PRESERVE) | What must be extended | What is genuinely new |
|---|---|---|---|
| **A — Field Agent Workspace** | Project/task/action assignment; issue/risk/action registers; workflow checklist completion; stakeholder contractor/supplier types; overdue alerts | Issue creation/status events; assign responsible participants beyond internal users; evidence semantics on documents | Site visits; daily site reports with **multiple observations**; completed/unfinished work per observation; problems/delays/blockers; simulated photo evidence; commitments/follow-up; verification of previously incomplete work |
| **B — AI Operational Intelligence** | Deterministic simulated AI with `simulation-v1`, findings vs suggestions vs sources separation, human-review badge, accept = draft, dismiss with audit, zero API calls | Use the currently inert prompt as scope; derive deadlines from context; link AI drafts to reports and participants; portfolio-wide scope | Field-report interpretation; issue classification; duplicate detection; department/responsible-party recommendation; organisation-wide executive summary; operational report drafting |
| **C — Organization-wide Coordination** | AI→human review→task creation; internal assignment; task/action progress; audit events; approval workflow | Evidence submission; authorised closure with verifier sign-off; actor attribution; notification on each transition | Field report as the chain entry point; issue creation from observation; event→notification wiring; verification record with pass/fail; escalation history |
| **D — Participant Workspaces** | Organizations/users/teams model; 7-role switcher; client profiles; stakeholder taxonomy; tenant switcher; explicit "not a security control" disclaimers | Extend users with participant type/memberships; extend stakeholder types with subcontractor/consultant/field agent; role/participant switcher preview | Departments; org memberships; project memberships; tailored dashboards for client, contractor, supplier, architect, engineer, consultant, field agent, Synapse staff and executive; effective-permission preview |
| **E — Financial & Administrative Coordination** | Illustrative budget totals and status lines; finance tab gate; document metadata; action follow-up; "no real transfers" discipline | Link invoices/supporting documents; financial follow-up actions; reuse approval UX | Payment requests; invoices as records; due dates; review/approval status; missing-documentation check; payment reminders; escalation; no money movement |
| **F — Notifications, Automation, Audit** | Notification inbox; 6 automations with simulated runs; audit log with origin filter and JSON export; overdue/deadline derivation; all integrations honestly `connected:false` | Audit actor attribution for all mutations; audit events for silent mutations; audit visibility for new modules; escalation history derived from events | Event→notification emitter for report/analysis/review/assignment/evidence/verification/payment; reminder records and send history; escalation records; automation triggers bound to new events |

---

## 4. Planned implementation phases (additive only)

| Phase | Work | Files touched | Preserves |
|---|---|---|---|
| **P1 — Data foundation** | New entity types and unions; new seed collections; new reducer events/selectors; notification emitter; merge-on-load for new collections | `src/data/types.ts`, new `src/data/seed/v2.ts`, `seed/index.ts`, `src/state/AppState.tsx` | All 24 existing collections and 26 events unchanged; seed merge/reset intact |
| **P2 — Navigation & shell** | New top-level routes and nav items; participant switcher; cross-links from Project/Executive | `src/App.tsx`, `src/components/Layout.tsx`, `src/pages/Organization.tsx`, `src/pages/Project.tsx`, `src/pages/Executive.tsx` | Sidebar groups and all existing routes untouched |
| **P3 — New workspaces** | Field Agent Workspace, Participant Workspaces, Financial Coordination | 3 new page files + i18n | No existing page removed or simplified |
| **P4 — Intelligence & coordination** | Extend AI tasks, automation triggers, approval kinds, report types, audit/notification wiring | `AIWorkspace.tsx`, `Automation.tsx`, `Approvals.tsx`, `ReportStudio.tsx`/`Reports.tsx` | Existing six AI tasks, four report types and document/decision approvals remain |
| **P5 — Verification & docs** | Build, route sweep, interaction tests, four V2 reports | Build + docs only | — |

---

## 5. Invariants — must remain true after V2

1. All 15 V1 pages remain reachable; no route, tab, report, document or project asset deleted.
2. All existing interactions still work: task/action changes, document statuses, AI accept/dismiss, automation runs, approvals, reports, EN/FR, themes.
3. AI remains deterministic, simulated, labelled, and never an approver. Accept creates a draft, never a decision.
4. No external API, n8n, Notion, payment provider or authentication service is connected or claimed as connected.
5. All new financial records remain illustrative; no transfer or payment execution is represented.
6. Role/participant switching stays an explicitly labelled demonstration preview, not authentication or server-side security.
7. Production tenancy, permission enforcement, file storage and audit immutability are described as **production requirements**, not implemented facts.
8. The Yasmina Garden dataset and its source-observed / illustrative distinction remain unchanged.

---

## 6. Open decisions (owner / CEO)

| ID | Question | V2 handling if undecided |
|---|---|---|
| V2-Q1 | Are participant dashboards demo previews only, or should they gate UI actions? | Implement as labelled previews; keep Finance-gate pattern; document that enforcement is production-only |
| V2-Q2 | Is payment-request approval authority domain-specific? | Show review/approve with comment, clearly illustrative; no real authority claim |
| V2-Q3 | Should photo evidence store real file bytes? | No — capture filename/caption and display a simulated thumbnail; no binary storage in `localStorage` |
| V2-Q4 | Should automation simulations become fully deterministic? | Keep existing random duration/record count for V1 runs (preservation); new V2 runs use fixed values and are labelled simulated |
| V2-Q5 | Real participant identities and department structure? | Seed fictional illustrative departments/memberships; keep all labels |

**Conclusion:** every V1 capability is preserved; V2 additions are integrated into the same application, navigation, state store, design system and demo-data narrative. No replacement application is proposed.

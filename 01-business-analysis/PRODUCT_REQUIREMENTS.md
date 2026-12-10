# Product Requirements — Synapse OS (Prototype Baseline)

**Version:** 1.0 · 09 Dec 2026
**Status:** PROPOSED baseline derived from S1/S2
**Companion:** `PRODUCT_DISCOVERY_REPORT.md`

---

## 1. Roles

Roles combine organization-level role, project membership and permission scope (PROPOSED).

| Role | Scope | Typical capabilities |
|---|---|---|
| Platform Operator | Platform | Provision tenants, monitor infrastructure; no routine tenant content access |
| Organization Owner / CEO | Organization | Oversight, user administration, project visibility, delegated approvals |
| Organization Administrator | Organization | Users, teams, settings, shared templates |
| Project Director / Manager | Project | Plan, team, registers, approvals within authority, reports |
| Project Administrator | Project | Run routines, maintain records, process documents, coordinate actions |
| Finance Coordinator | Project | Authorized financial records and reports |
| Technical Reviewer / Consultant | Assigned | Review documents, submit comments |
| External Stakeholder / Guest | Explicitly shared | View shared information, act on assigned actions, expiring access |
| Auditor / Read-only | Organization | Read permitted records and audit trails |

**Demo identity:** the prototype signs in implicitly as *Nadia El Amrani — Organization
Owner / CEO* of Synapse Advisory, with a role switcher in Organization settings that changes
visible capabilities (clearly a simulation, not auth).

## 2. Permission model

Permissions are verbs on resource types:

```
view · create · edit · approve · export · invite · administer
```

Effective permission = org role grants ∩ project membership grants ∩ explicit share.
Deny by default. Approval authority is separately granted per domain (documents, decisions,
financial). Sensitive actions are logged in `AuditEvent`.

Prototype: capability map drives UI affordances (e.g. finance tab shows restricted notice for
non-finance roles). Not a security control.

## 3. Core user journeys

### J1 — CEO portfolio review
Open Executive Overview → scan KPIs and health → open a priority alert → open the project →
review progress and pending decision → return to portfolio.

### J2 — Project administrator daily routine
Open project → Workflows → "Daily Operations" run → review alerts → work through checklist
items → complete actions → verify document checks → generate the daily report.

### J3 — Document intake & review
Documents → open an incoming document → review metadata, version, AI-suggested
classification → confirm category → request/record review → status becomes "In review" or
"Approved" with an audit entry.

### J4 — Action management
Registers → create action with owner, due date, priority, linked record → appears in the
open-actions list and in alerts when overdue → mark complete with evidence.

### J5 — Decision approval
Approvals queue → open decision → read context, options, recommendation → approve or reject
with comment → decision register and audit update → project header reflects the change.

### J6 — AI-assisted risk review
AI Workspace → select "Identify risks" → read cited suggestions → accept one → becomes a
draft risk/action requiring validation → dismiss another. Output remains labelled simulated.

### J7 — Automation result inspection
Automation → open "Document Intake Triage" → inspect last run (simulated) → see documents
triaged, one warning, human approval required → open the affected document.

### J8 — Language switch
Anywhere → FR/EN toggle → navigation, page, labels, statuses, numbers and dates switch
without losing context.

## 4. Functional requirements

### 4.1 Shell & navigation
- **FR-SHELL-01** Persistent sidebar with grouped navigation and active state.
- **FR-SHELL-02** Topbar: org switcher, global search (⌘K), notifications, language, profile.
- **FR-SHELL-03** Responsive: sidebar collapses to overlay under 1024px.
- **FR-SHELL-04** Breadcrumbs on project pages; back to portfolio.
- **FR-SHELL-05** Toasts for all demo mutations.

### 4.2 Executive Overview
- **FR-EXE-01** Portfolio KPI strip (projects, at-risk, open actions, pending approvals).
- **FR-EXE-02** Project health cards with phase, progress, next milestone, trend.
- **FR-EXE-03** Priority alerts derived from overdue tasks, document reviews, risks.
- **FR-EXE-04** Pending approvals list with inline approve/reject.
- **FR-EXE-05** Activity feed filtered to organization.
- **FR-EXE-06** Portfolio allocation chart.
- **FR-EXE-07** Explicit illustrative-data notice.

### 4.3 Portfolio
- **FR-POR-01** Cards and table views; filter by phase, health, category.
- **FR-POR-02** Text search; sort by progress/name/next milestone.
- **FR-POR-03** Demonstration-project labels on fictional projects.
- **FR-POR-04** Open project workspace from any card/row.

### 4.4 Project workspace
- **FR-PRJ-01** Header: code, name, location, phase, health, progress, owner, next milestone.
- **FR-PRJ-02** Tabs: Overview, Planning, Documents, Stakeholders, Financials, Registers,
  Workflows, Activity, Reports.
- **FR-PRJ-03** Project-scoped data only; deep-linkable tab routes.
- **FR-PRJ-04** Quick actions: new action, upload (simulated), generate report.

### 4.5 Planning
- **FR-PLN-01** Phase timeline with milestones.
- **FR-PLN-02** Task table: title, owner, due, priority, status, progress.
- **FR-PLN-03** Change task status and assignee; persisted.
- **FR-PLN-04** Overdue highlighting and dependency indicators.

### 4.6 Documents
- **FR-DOC-01** Filter by category/status/project; search.
- **FR-DOC-02** Detail drawer: metadata, version history, review state, linked records.
- **FR-DOC-03** Review actions update status and append audit event.
- **FR-DOC-04** AI classification suggestion labelled as simulated.
- **FR-DOC-05** Access level surfaced (project team / restricted / external).

### 4.7 Stakeholders
- **FR-STK-01** Directory with organization, contact, role, project(s), access level.
- **FR-STK-02** Detail drawer with communication log.
- **FR-STK-03** Filter by project and type.

### 4.8 Financials
- **FR-FIN-01** Budget summary: planned, committed, actual (illustrative).
- **FR-FIN-02** Budget lines by category with variance.
- **FR-FIN-03** Funding/payment milestones.
- **FR-FIN-04** Persistent "Illustrative data — not Synapse financial records" notice.
- **FR-FIN-05** Restricted-access notice for non-finance roles.

### 4.9 Registers
- **FR-REG-01** Unified register with tabs: Actions, Issues, Risks, Decisions.
- **FR-REG-02** Create action (title, owner, due, priority, linked record).
- **FR-REG-03** Detail drawer per record.
- **FR-REG-04** Status transitions logged.
- **FR-REG-05** Counts reflected in executive overview.

### 4.10 Workflows
- **FR-WFL-01** Checklist template list with cadence and owner.
- **FR-WFL-02** Dated run with ordered items, required flags, completion.
- **FR-WFL-03** Checking an item updates progress; required items gate completion.
- **FR-WFL-04** Run summary and completion timestamp.

### 4.11 Approvals
- **FR-APR-01** Global approval queue (documents + decisions).
- **FR-APR-02** Detail with context, evidence links, requester, due.
- **FR-APR-03** Approve / reject with mandatory comment on reject.
- **FR-APR-04** Audit event + status propagation.

### 4.12 AI Workspace
- **FR-AI-01** Project selector and six preset tasks.
- **FR-AI-02** Deterministic, cited, structured output per task.
- **FR-AI-03** "Simulated AI" badge and no-model disclosure.
- **FR-AI-04** Accept suggestion → creates draft action/risk (human validation).
- **FR-AI-05** Dismiss suggestion with feedback.
- **FR-AI-06** Run metadata (task, project, generated at, sources).

### 4.13 Automation
- **FR-AUT-01** Catalogue: name, purpose, trigger, inputs, status, last run, result.
- **FR-AUT-02** Human-approval indicator.
- **FR-AUT-03** Execution drawer with simulated timeline and affected records.
- **FR-AUT-04** "Synapse-managed · no n8n connection" disclosure.
- **FR-AUT-05** Clear separation from client business-rule settings.

### 4.14 Reports & Audit
- **FR-REP-01** Report catalogue (project status, portfolio, daily routine, risk).
- **FR-REP-02** Generated report preview with illustrative watermark.
- **FR-REP-03** Print / JSON export (client-side).
- **FR-REP-04** Audit log with actor, action, target, time, source (human/system).

### 4.15 Organization & Administration
- **FR-ORG-01** Org profile, teams, members, invitations, role matrix.
- **FR-ORG-02** Organization settings (language, week start, notifications).
- **FR-ADM-01** Platform/integration status (simulated).
- **FR-ADM-02** Operator-only automation visibility note.
- **FR-ADM-03** Tenant switcher demonstrating multi-tenancy with explicit warning.

### 4.16 Localization
- **FR-I18N-01** Every UI string via dictionary; no hard-coded user-facing text.
- **FR-I18N-02** FR and EN complete; persisted preference.
- **FR-I18N-03** Locale-aware date/number/currency (MAD).
- **FR-I18N-04** No duplicated page trees.

### 4.17 Demo integrity
- **FR-DEM-01** No dead buttons: every visible control does something or is disabled with
  a reason.
- **FR-DEM-02** Illustrative/simulated data labelled at surface level.
- **FR-DEM-03** Mutations persist and propagate.
- **FR-DEM-04** Reset demo data action.

## 5. Non-functional requirements (prototype)

- **NFR-01** TypeScript strict; production build clean.
- **NFR-02** First meaningful paint < 2s locally.
- **NFR-03** Keyboard accessible: focus states, Escape closes overlays, ⌘K palette.
- **NFR-04** Contrast ≥ WCAG AA for body text on dark surfaces.
- **NFR-05** No external network calls at runtime.
- **NFR-06** No secrets in source.
- **NFR-07** Bundle split per route (lazy where sensible).

## 6. Out of scope

Authentication, authorization enforcement, persistence server, uploads, real AI, real n8n,
email/calendar, billing, e-signature, external portal, full financial engine, native mobile.

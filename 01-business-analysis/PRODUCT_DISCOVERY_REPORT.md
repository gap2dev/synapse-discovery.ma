# DELIVERABLE 1 — Synapse Product Discovery Report

**Project:** Synapse OS — Project Operations & Intelligence Platform
**Version:** 1.0 · 09 December 2026
**Status:** Working baseline for CEO review
**Author:** Lead Product Architect (AI-assisted, under human accountability)

---

## 0. Executive summary

Synapse Advisory coordinates complex property-development projects. Its work spans
project steering, coordination, document control, operational follow-up and financial
coordination. Today, that coordination is largely manual and distributed across documents,
messages and individual routines. The opportunity is to create **one operational system of
record** for the portfolio.

Synapse OS is therefore not a dashboard and not a checklist. It is a **multi-project,
multi-tenant operating platform** with four layers of value:

1. **Portfolio command** — one consolidated view of every project, its health, decisions,
   risks and pending approvals.
2. **Project workspaces** — each project owns its team, plan, documents, stakeholders,
   registers, checklists, financial coordination and history.
3. **Governed operations** — traceable actions, approvals, document reviews and audit.
4. **Intelligence** — AI-assisted analysis and Synapse-managed automation that prepare work
   for humans without taking consequential decisions.

The business model is distinctive: **Synapse operates the technical automation layer**
(n8n workflows, AI agents, integrations) on behalf of clients. Clients configure business
rules and approve outcomes; they never configure n8n. The product must therefore present
*outcomes and controls*, not workflow plumbing.

This report consolidates discovery, defines the product and its scope, and proposes the
prototype and delivery plan. It is followed by the working prototype in `app/`.

---

## 1. Understanding of the business

### 1.1 What Synapse does (as evidenced)

| Element | Classification | Note |
|---|---|---|
| Synapse coordinates development projects | CONFIRMED (S1) | Core product statement and brochure role |
| Yasmina Garden: hotel + luxury villas, El Ouidane (Marrakech) | SOURCE OBSERVATION (S1) | 44 villas, hotel, commercial centre, leisure facilities |
| Synapse role on Yasmina Garden: "Direction Pilotage et Opération" | SOURCE OBSERVATION (S1) | As printed in the brochure per S1 |
| Synapse activity includes "Coordination - Financement" | SOURCE OBSERVATION (S1) | Precise financial scope is TO VALIDATE |
| Daily operational routine exists around documents, registers, alerts, validation, reports | SOURCE OBSERVATION (S1, checklist image) | Exact rules TO VALIDATE |
| Synapse will operate automation infrastructure for clients | CONFIRMED (master prompt + S1 direction) | n8n, agents, integrations behind the product |

### 1.2 The operational reality the product must absorb

From the Blueprint and the checklist observation, Synapse's operating rhythm is:

- A **project administrator** runs a daily routine: alerts → registers → incoming documents →
  validity checks → action closure → afternoon quality checks → report.
- **Documents arrive continuously** and must be named, classified, versioned and validated.
- **Actions, issues, risks and decisions** must be owned, dated and evidenced.
- **Leadership** needs a consolidated portfolio view and a queue of decisions.
- **External parties** (clients, architects, engineering offices, contractors, banks,
  investors) participate but must see only what is shared with them.
- **Financial coordination** exists but its exact mechanics are undefined.

### 1.3 Business model (confirmed direction)

```
CLIENT (business user)
   │  configures business rules, inputs, thresholds, approvals
   ▼
SYNAPSE OS  (frontend + backend/business logic)
   │  governed requests, tenant-scoped
   ▼
AUTOMATION ORCHESTRATION LAYER  (Synapse-managed)
   │
   ▼
n8n workflows · AI agents · external integrations · document processing
   │
   ▼
RESULTS RETURN TO THE APPLICATION  → human review → audit
```

Two categories must never be mixed in the UI:

- **Client-configurable business rules** — settings, instructions, inputs, thresholds,
  approval preferences, recipients, cadence. Safe, business-level, explainable.
- **Synapse-managed automation logic** — workflow definitions, node graphs, credentials,
  API endpoints, model orchestration, retry logic. Visible only as *status and outcomes*,
  and only to authorised Synapse operators.

This is a **managed-automation SaaS**, not a workflow-builder. That distinction drives the
entire information architecture.

---

## 2. Product vision

> **One secure platform through which Synapse coordinates and supervises several development
> projects simultaneously — with each project owning its team, documents, plan, decisions,
> risks, financial coordination and history, and with AI and automation accelerating the work
> without removing human accountability.**

### 2.1 Product principles

1. **Project-centric.** Operational records belong to a project unless explicitly
   organization-wide.
2. **Tenant isolation first.** Organization boundary is a security boundary, enforced
   server-side in production.
3. **Human accountability.** AI recommends and prepares; authorised people approve.
4. **Traceability.** Who did what, when, on which record, human- or AI-initiated.
5. **Evidence-linked work.** Every action, alert, decision and report links to its source.
6. **Configurable at business level, managed at technical level.**
7. **Incremental delivery.** End-to-end capabilities, not disconnected screens.
8. **Portable knowledge.** Project knowledge lives in the platform, not in a chat history.

### 2.2 What the product is not

- Not a generic to-do list or a checklist-only tool.
- Not a chatbot wrapper.
- Not a replacement for engineering, legal, financial or regulatory sign-off.
- Not an autonomous system permitted to approve consequential decisions.
- Not an n8n front-end or a workflow builder for clients.

---

## 3. Agreed SaaS model

### 3.1 Two-level scope

| Level | Purpose | Example |
|---|---|---|
| Platform | Operations, tenant provisioning | Synapse platform operator |
| Organization / tenant | Company boundary: users, settings, data, subscription | Synapse Advisory |
| Project | Development engagement managed by an organization | Yasmina Garden |
| Project workspace | Operational context | Plan, documents, registers |
| Work item | Action, decision, issue, risk, alert, deliverable | Review a technical document |

A project is **not** a tenant.

### 3.2 Tenancy model

- Every tenant-owned row carries `organization_id` or is reachable only through a
  tenant-scoped parent.
- Every project belongs to exactly one organization.
- Tenant context is derived from authenticated authorization — never from a client-supplied
  tenant ID.
- Application authorization is reinforced by database constraints and/or PostgreSQL
  row-level security.
- File paths, signed URLs, jobs, AI retrieval, caches, search and exports are all
  tenant-scoped.
- Cross-tenant reads, writes, searches and downloads are tested and denied.

**Recommended baseline (PROPOSED):** one application, one shared PostgreSQL database with
strict tenant scoping and RLS. Separate object-storage namespaces. Database-per-tenant only
if scale, contracts or regulation justify it.

### 3.3 Commercial readiness (not in prototype)

Tenant lifecycle, plan/feature flags, usage metering, onboarding, support tooling and
billing boundaries are anticipated in the data model but **not implemented**. Billing is
explicitly out of scope for the prototype.

---

## 4. Complete functional scope

The target capability map (14 modules) is preserved from the Blueprint and expanded into
the prototype's information architecture.

| # | Module | Prototype depth | Production requirement |
|---|---|---|---|
| 1 | Executive Overview | Full | Live portfolio aggregation, role-filtered |
| 2 | Organization & Identity | Full (demo) | SSO/OIDC, MFA, invitations, SCIM optional |
| 3 | Project Portfolio | Full | Creation workflow, templates, archive |
| 4 | Project Workspace | Full | Same, plus full permissions |
| 5 | Planning & Controls | Full | Dependencies engine, baselines, critical path |
| 6 | Stakeholder Management | Full | External portal, expiring access |
| 7 | Document Management | Full (metadata + versions) | Upload, malware scan, signed URLs, OCR |
| 8 | Operational Workflows | Full (checklist runs) | Template versioning, recurrence, escalation |
| 9 | Actions / Issues / Risks / Decisions | Full | Approval authority matrix |
| 10 | Financial Coordination | Illustrative | Defined financial model, restricted access |
| 11 | Alerts & Notifications | Full (derived) | Delivery channels, preferences, digests |
| 12 | AI Workspace | Simulated | AI gateway, retrieval, evaluation, logging |
| 13 | Reports & Audit | Full (demo) | Exports, scheduled reports, immutable audit |
| 14 | Administration | Full (demo) | Tenant provisioning, flags, integrations |

Additional prototype surfaces: **Automation Overview** (Synapse-managed, business-level) and
**Tenant Switcher** (demonstrating the SaaS architecture, clearly simulated).

### 4.1 Module detail

**Executive Overview** — portfolio KPIs, project health cards, priority alert queue, pending
approvals, decision queue, portfolio timeline, activity feed, and a "portfolio at a glance"
chart. Every metric labelled illustrative.

**Organization** — profile, departments/teams, users, invitations, roles, organization
settings. Role matrix readable by non-technical users.

**Portfolio** — multiple projects, categorization (asset class, phase, geography, health),
comparison table, filters, archived projects.

**Project Workspace** — tabbed environment: Overview, Planning, Documents, Stakeholders,
Financials, Registers, Workflows, Activity, Reports. Persistent project header with code,
phase, health, progress, owner, next milestone and quick actions.

**Planning** — phases, milestones, tasks, dependencies, owners, due dates, progress.
Tasks can be updated in the prototype (status, assignee) and persist locally.

**Stakeholders** — directory of organisations and contacts, project roles, communication log,
access level.

**Documents** — library with category, status (draft/in review/approved/superseded), version
history, metadata, access level, linked project, and a detail drawer with review actions.

**Workflows** — checklist templates (daily operations, document intake, milestone readiness)
and dated runs. Items can be checked; verification and completion are distinct.

**Registers** — actions, issues, risks and decisions in one register surface with filters,
owners, due dates, severity, status and detail views. Creating an action is a first-class
interaction.

**Financials** — budget lines, planned vs committed vs actual (illustrative), funding status,
payment milestones, financial documents. Prominent "Illustrative data" banner and restricted
role note.

**AI Workspace** — project-scoped assistant with preset tasks: summarize state, review a
document, extract information, identify risks, suggest next actions, draft a report. Output
is scripted, cited, labelled **Simulated**, and requires human acceptance before it becomes
an action.

**Automation** — business-level catalogue of Synapse-managed workflows: purpose, trigger,
inputs, last run, result, status, human approval requirement. Execution detail drawer with a
simulated timeline. Explicit "no n8n connection" disclosure.

**Reports & Audit** — project/portfolio report previews, export actions (print/JSON), audit
event log with actor, action, target and timestamp.

**Administration** — platform configuration, integration status, automation visibility
(operator-only), system activity, feature flags. Clearly separated from client settings.

---

## 5. Multi-project architecture

```
ORGANIZATION: Synapse Advisory
├── Users, teams, roles, settings
├── Portfolio
│   ├── Yasmina Garden            [source-observed demonstration project]
│   ├── Atlas Ridge Residences    [fictional demonstration project]
│   ├── Medina Courtyard Hotel    [fictional demonstration project]
│   └── Anfa Business Park        [fictional demonstration project]
└── Shared: stakeholders, document taxonomy, workflow templates
```

Each project owns: `project`, `phases`, `milestones`, `tasks`, `documents` (+versions,
reviews), `stakeholders`, `financialRecords`, `actions`, `issues`, `risks`, `decisions`,
`workflowRuns` (+items), `activity`, `reports`, `alerts`.

Cross-project views (portfolio, stakeholder directory, document library, registers) aggregate
by permission. Nothing in the data model is single-project.

**Demonstration set:**

| Project | Origin | Purpose in demo |
|---|---|---|
| Yasmina Garden | Source-observed (S1) | Primary CEO journey |
| Atlas Ridge Residences | ILLUSTRATIVE | Shows design-phase project & comparison |
| Medina Courtyard Hotel | ILLUSTRATIVE | Shows planning-phase project |
| Anfa Business Park | ILLUSTRATIVE | Shows completion/handover project |

All non-Yasmina projects display a "Demonstration project" label. Yasmina Garden data
(progress, budget, dates) is illustrative and labelled in context.

---

## 6. Synapse-managed automation model

### 6.1 Separation of concerns

| Layer | Owner | Exposed to client? |
|---|---|---|
| Business rules & preferences | Client | Yes — editable settings |
| Approval policy | Client (within Synapse-approved options) | Yes — selectable |
| Automation catalogue & outcomes | Synapse | Yes — read-only results |
| Workflow definitions / node graphs | Synapse | No |
| Credentials, endpoints, model routing | Synapse | No |
| Execution logs (technical) | Synapse operator | Operator only |

### 6.2 What the client sees

- A named automation ("Document Intake Triage"), its **business purpose**, its **trigger in
  business terms** ("When a document is added to a project"), its **inputs**, **last result**,
  **status**, and whether **human approval** is required.
- Errors expressed in business language, with the manual fallback ("Assign for manual review").

### 6.3 What the client can configure

Thresholds, recipients, cadence, approval requirements, notification preferences, document
categories, checklist templates, project-specific rules. All validated server-side in
production.

### 6.4 Production architecture (PROPOSED)

- Synapse OS backend calls an internal **automation orchestrator API** — never n8n directly
  from the browser.
- Orchestrator stores workflow versions, maps business actions to executions, enforces
  tenant context, retries, and writes results back through signed, idempotent callbacks.
- Every execution carries `organization_id`, `project_id`, `automation_id`, `run_id`,
  `initiated_by`, `input_hash` and produces an `AuditEvent`.
- Human-approval gates are first-class states, not UI suggestions.

---

## 7. Proposed technical architecture

### 7.1 Prototype stack (implemented)

| Layer | Choice | Reason |
|---|---|---|
| UI | React 18 + TypeScript + Vite | Fast, typed, maintainable, easy to hand over |
| Styling | Tailwind CSS v4 | Token-driven design system |
| Icons | Lucide | Consistent, lightweight |
| Charts | Recharts | Composable, themeable |
| Motion | Framer Motion | Controlled micro-interactions |
| Routing | React Router | Real navigation, deep links |
| State | React Context + reducer, localStorage | Adequate for a prototype; swappable for API |
| i18n | Custom typed dictionary (`en`/`fr`) | No duplicated pages; extensible |

### 7.2 Production architecture (PROPOSED)

- **Frontend:** Next.js + TypeScript (or the same React SPA) — responsive web.
- **Backend:** NestJS modular monolith; strict domain modules; validation; authorization.
- **Database:** PostgreSQL + Prisma or Drizzle; RLS and foreign keys.
- **Jobs:** Redis + BullMQ for document processing, notifications, reports.
- **Storage:** S3-compatible private object storage; signed URLs; versioning.
- **AI:** Python/FastAPI behind an internal AI gateway; scoped retrieval; structured outputs;
  logs; evaluation.
- **Search:** PostgreSQL full-text first; vector search when justified.
- **Auth:** OIDC provider or maintained auth library; MFA; session revocation.
- **Deploy:** Dockerized services, managed DB/storage, backups, observability.

### 7.3 Permission model (PROPOSED)

Organization role × project membership × permission scope. Permissions are verbs
(`view`, `create`, `edit`, `approve`, `export`, `invite`, `administer`) applied to resource
types. Deny by default. External stakeholders get expiring, explicitly scoped access.
Approval authority is a separate, explicit grant.

---

## 8. Proposed prototype scope

### 8.1 In scope (built)

- Application shell: sidebar, topbar, org switcher, language switcher, search, notifications.
- Executive Overview with portfolio KPIs, health, alerts, approvals, activity.
- Portfolio with 4 projects, filters, comparison.
- Yasmina Garden workspace with all nine tabs and rich seeded data.
- Working interactions: project switch, task status/assignee update, checklist completion,
  action creation, issue/decision detail, document review, approval approve/reject,
  stakeholder detail, AI generation + accept-as-action, automation run inspection,
  notifications, report generation/export, FR/EN switch.
- AI Workspace (simulated, labelled, cited).
- Automation Overview (simulated, labelled, Synapse-managed).
- Reports & Audit.
- Organization & Administration.
- Light/dark? — dark-first premium theme only; density/responsive behaviour.
- Local persistence of demo mutations.

### 8.2 Out of scope (documented)

Real authentication, real tenant isolation, file upload/storage, real AI/n8n calls, billing,
email/calendar integrations, e-signature, full financial calculations, native mobile, public
external portal.

### 8.3 Acceptance criteria (prototype)

1. `npm run build` completes with no TypeScript errors.
2. Every sidebar and project tab route renders without error.
3. The 12-step CEO journey completes without a dead end.
4. FR/EN switch translates navigation, titles, buttons, statuses, empty states and seeded
   content; no raw translation keys are visible.
5. Demo mutations persist across reload and are reflected in portfolio/executive views.
6. Every illustrative/simulated surface is explicitly labelled.
7. Responsive at 1440, 1024, 768 and 390 px with usable navigation.
8. No secrets, credentials or external calls in the frontend.

---

## 9. Implementation phases

| Phase | Focus | Deliverable | Exit gate |
|---|---|---|---|
| 0 | Discovery | Source register, this report | Gaps acknowledged |
| 1 | Product definition | Requirements, modules, roles, journeys | Scope agreed |
| 2 | Planning | Roadmap, architecture, acceptance criteria | Stack confirmed |
| 3 | Design | Tokens, shell, components, localization | Design system documented |
| 4 | Build | Interactive prototype | Builds, routes work |
| 5 | Validation | QA, responsive, bilingual checks | Acceptance criteria met |
| 6 | Presentation | Demo script, limitations, decisions | CEO-ready |

The Blueprint's production roadmap (Foundation → Project core → Document/workflow MVP →
Reporting/pilot → AI → Full modules → Commercial readiness) remains the post-prototype plan.

---

## 10. Risks and unresolved questions

### 10.1 Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Missing brochure/checklist sources | Wrong project detail or invented facts | Blueprint-only claims; label illustrative; request documents |
| Scope explosion | Prototype becomes shallow | Fixed acceptance criteria; prioritised modules |
| Confusing prototype with production security | False assurance | Persistent demo banners; limitations document |
| Automation exposed as workflow builder | Wrong business model | Business-level catalogue only; no node graphs |
| AI over-trust | Unsafe decisions | Simulated labels, citations, human acceptance step |
| Financial sensitivity | Reputational/legal risk | Illustrative values only; role restriction noted |
| Bilingual drift | Incomplete French | Single typed dictionary; QA pass over both locales |
| Overengineering | Delayed demo | Context + reducer, no premature backend |

### 10.2 Questions requiring Synapse / CEO confirmation

1. **Pilot project authorisation** — may Yasmina Garden be used as the demonstration project
   with illustrative figures, and may its brochure be shared with the build team?
2. **Approval authority matrix** — who may approve documents, decisions, and financial
   states, by role?
3. **Financial scope** — what exactly is tracked, calculated, approved and reported
   ("Coordination - Financement")?
4. **Document taxonomy** — naming convention, folder structure, metadata, review rules?
5. **Register schemas** — required fields for actions, issues, risks, decisions, BPE state?
6. **Service catalogue** — which Synapse services must the platform represent?
7. **Automation inventory** — which n8n workflows exist today, and which are planned?
8. **Tenant/commercial model** — target external customers, plans, hosting, data residency?
9. **Stack approval** — confirm the production baseline after POC.
10. **Integration inventory** — email, storage, calendar, accounting, messaging.

None of these block the prototype; they block production commitments.

---

## 11. Decisions already fixed (do not re-ask)

- Complete product vision, not checklist-only.
- Multi-project from day one.
- Multi-tenant architecture direction from day one.
- Internal-first, external SaaS later.
- Human approval for consequential actions; AI never approves.
- Synapse manages automation infrastructure; clients do not configure n8n.
- Premium futuristic enterprise SaaS visual direction.
- French and English interface localization.
- Financial and operational figures illustrative until confirmed.

---

## 12. What was inspected

- `~/Agent-Workspaces/` structure and parent operating rules.
- S1 and S2 master blueprints (full text extracted from PDF).
- Workspace and home directory searched for the Yasmina brochure and CEO checklist image.
- No existing Synapse prototype or codebase was found; this workspace is new.

**Next:** see `01-business-analysis/PRODUCT_REQUIREMENTS.md`,
`03-architecture/TECHNICAL_ARCHITECTURE.md`, `04-design/DESIGN_SYSTEM.md`,
`05-delivery/IMPLEMENTATION_PLAN.md`.

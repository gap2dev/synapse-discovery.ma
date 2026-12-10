# Technical Architecture — Synapse OS

**Version:** 1.0 · 09 Dec 2026
**Status:** Prototype architecture implemented; production target PROPOSED.

---

## 1. System overview

### 1.1 Prototype (implemented)

```
Browser
└── React SPA (Vite, TypeScript)
    ├── Router (React Router)
    ├── AppState (Context + reducer, localStorage persistence)
    ├── i18n (en/fr typed dictionary)
    ├── Seed data (4 projects, tenants, registers)
    └── Simulated AI + automation engines (deterministic, labelled)
```

No backend, no network calls, no credentials. This is intentional: the prototype validates
UX and business workflows, not infrastructure.

### 1.2 Production target (PROPOSED)

```
Browser / responsive web
        │ HTTPS (secure cookies / OIDC)
        ▼
Next.js frontend  ──►  NestJS modular monolith API (TypeScript)
                              │
              ┌───────────────┼────────────────┬───────────────┐
              ▼               ▼                ▼               ▼
        PostgreSQL       Object storage     Redis/BullMQ    Audit log
        (RLS, FKs)       (S3, signed URLs)  (jobs)          (append-only)
                              │
                              ▼
                     Internal AI Gateway (FastAPI)
                     ├── retrieval (tenant-scoped)
                     ├── provider adapters
                     ├── structured outputs + validation
                     └── run logs / evaluation
                              │
                              ▼
              Automation Orchestrator (Synapse-managed)
              ├── n8n workflow versions
              ├── business-action → run mapping
              ├── retries / idempotency / callbacks
              └── human-approval gates
                              │
                              ▼
                  External integrations (email, storage, calendar, APIs)
```

**Request path:** Browser → frontend → authenticated API → tenant/project authorization →
domain modules → PostgreSQL/storage/queue → AI gateway (if needed) → human review → audit.

## 2. Frontend architecture

### 2.1 Layers

| Layer | Responsibility |
|---|---|
| `pages/` | Route-level composition; no business rules |
| `components/ui` | Design-system primitives; presentation only |
| `components/layout` | Shell, navigation, overlays |
| `components/charts` | Themed visualisations |
| `state/` | Single source of in-memory truth; typed actions/selectors |
| `data/` | Types + seeded dataset (illustrative) |
| `lib/` | Formatting, simulation engines, report builders, utilities |
| `i18n/` | Dictionaries + provider + typed `t()` |
| `services/` | Future API boundary (documented, stubbed) |

### 2.2 State shape

```ts
interface AppState {
  lang: 'en' | 'fr'
  organizationId: string
  projectId: string            // last active project
  users, projects, tasks, documents, documentVersions, stakeholders,
  actions, issues, risks, decisions, financials, workflowRuns,
  automations, alerts, notifications, audit, approvals, aiSuggestions
  ui: { sidebarOpen, commandOpen, ... }
}
```

Derived selectors compute KPIs, project health, overdue items and approval queues. Mutations
are reducer actions that also append an `AuditEvent`. Persistence is versioned.

### 2.3 Routing

```
/                         Executive Overview
/portfolio                Portfolio
/projects/:id             Project workspace
  overview | planning | documents | stakeholders | financials
  registers | workflows | activity | reports
/documents                Global document library
/stakeholders             Global directory
/workflows                Templates & runs
/approvals                Approval queue
/ai                       AI Workspace
/automations              Synapse-managed automation
/reports                  Reports & audit
/organization             Org profile, teams, users, roles
/administration           Platform & integration admin
/settings                 Preferences
```

Unknown routes render a designed 404 with navigation back to safety.

### 2.4 Production migration path

1. Replace seed imports with React Query + typed API client.
2. Move reducer mutations behind service calls; optimistic updates.
3. Introduce auth context and server-driven capability map.
4. Add route guards driven by capabilities (defence-in-depth, not the only control).
5. Split heavy routes (already lazy-ready).

## 3. Data model

### 3.1 Core entities

| Entity | Key fields | Relationships |
|---|---|---|
| Organization | id, name, slug, plan, settings | 1—N membership, project |
| User | id, name, email, avatar, title | N—M org via membership |
| OrganizationMembership | userId, orgId, role, status | → Org, User |
| Team | id, orgId, name, leadId | N—M members |
| Project | id, orgId, code, name, location, category, phase, status, health, progress, ownerId, startDate, targetDate | → Org; 1—N everything project-scoped |
| ProjectMembership | projectId, userId, projectRole | → Project, User |
| Stakeholder | id, orgId, projectIds, type, organization, contact, role, access | N—M project |
| Phase / Milestone | id, projectId, name, start, end, status, progress, dependencies | → Project |
| Task | id, projectId, milestoneId, title, ownerId, dueDate, priority, status, progress | → Project |
| Document | id, orgId, projectId, title, category, status, access, currentVersion, ownerId, updatedAt | 1—N versions/reviews |
| DocumentVersion | id, documentId, version, storageKey, checksum, uploadedBy, createdAt | → Document |
| DocumentReview | id, documentId, reviewerId, state, comment, decidedAt | → Document |
| Action | id, projectId, title, ownerId, dueDate, priority, status, linkedType, linkedId | → Project |
| Issue | id, projectId, title, severity, ownerId, status, description | → Project |
| Risk | id, projectId, title, probability, impact, mitigation, ownerId, status | → Project |
| Decision | id, projectId, title, requestedBy, authority, options, recommendation, status, decidedAt | → Project |
| FinancialRecord | id, projectId, category, label, planned, committed, actual, currency, status | → Project |
| WorkflowTemplate | id, orgId, name, cadence, items[] | → Runs |
| WorkflowRun | id, projectId, templateId, date, status, assigneeId, items[] | → Project |
| ChecklistItem | id, runId, label, required, done, verifiedBy | → Run |
| Automation | id, name, purpose, trigger, inputs, status, lastRunAt, requiresApproval, orgScope | → Runs |
| AutomationRun | id, automationId, projectId, startedAt, status, summary, records[], warnings[] | → Automation |
| Alert | id, projectId, type, severity, title, sourceType, sourceId, dueDate, state | |
| AIJob / Suggestion | id, projectId, task, model(demo), sources[], output, state | |
| AuditEvent | id, orgId, actorId, action, targetType, targetId, at, origin(human/system/ai) | |
| Approval | id, orgId, projectId, type, title, requestedBy, dueDate, state, context | |

### 3.2 Data rules

- Immutable string IDs; never names as keys.
- UTC timestamps; locale-aware display.
- Explicit status enums; transitions validated in production.
- Document versions immutable.
- Foreign keys prevent cross-tenant relations; RLS in production.
- Financial access is role-restricted and logged.

### 3.3 Prototype types

Implemented in `app/src/data/types.ts` with discriminated unions for registers and strict
literal unions for statuses.

## 4. Multi-project model

- `Project` belongs to exactly one `Organization`.
- All project-scoped tables carry `projectId` (and `orgId` denormalised for enforcement).
- Portfolio views aggregate `projects` filtered by membership.
- Project switching changes the workspace route and re-scopes every query.
- Templates (workflows, document taxonomy) are organization-scoped and instantiated per
  project.

## 5. Multi-tenant model

| Concern | Prototype | Production |
|---|---|---|
| Tenant context | `organizationId` in state | Derived from authenticated session |
| Isolation | Simulated filtering | Server-side scoping + PostgreSQL RLS |
| Object storage | None | Per-tenant prefixes, signed URLs |
| Search / AI retrieval | Local arrays | Tenant-scoped query + retrieval filters |
| Jobs / exports | None | Tenant context in every job payload |
| Operator access | Demo banner | Separate operator console, logged access |

**Explicit statement:** switching tenant in the browser is a **demonstration of information
architecture**, not a security control. Cross-tenant isolation must be enforced by the
backend and database and proven with tests.

## 6. Permission model

```
effective = orgRole.grants ∩ projectMembership.grants ∩ resourceShare
approval  = explicit domain grant (documents | decisions | financial)
```

- Deny by default; least privilege.
- Separate `view/create/edit/approve/export/invite/administer`.
- External stakeholders: expiring access, scoped projects, no export by default.
- Privileged actions write audit events.
- UI hides/disables unauthorised affordances; the server re-checks every request.

Production tables: `roles`, `permissions`, `role_permissions`, `memberships`,
`project_memberships`, `resource_shares`, `approval_grants`.

## 7. Automation architecture

See `07-ai/AI_AND_AUTOMATION_SPEC.md`. Key points:

- Backend → Orchestrator API → n8n; never browser → n8n.
- Every run is tenant/project-scoped, idempotent, auditable.
- Client sees business configuration and results only.
- Human-approval gates are state machines, not prompts.
- Failures degrade to manual workflows.

## 8. AI integration architecture

- Internal AI gateway abstracts providers; no provider SDK in business modules.
- Retrieval enforces tenant/project permissions **before** context assembly.
- Structured outputs validated against schemas before persistence.
- Every output cites sources and carries a review state.
- Prompt-injection defences: documents are untrusted; tool allowlists; no autonomous writes.
- Deterministic code owns deadlines, status transitions, calculations and access control.
- Logs capture provider, model, agent version, sources, tool calls, output, reviewer decision.
- Evaluation set required before production enablement.

## 9. Security & production readiness

| Area | Requirement |
|---|---|
| Identity | OIDC, MFA, secure sessions, revocation, recovery |
| Authorization | Server-side RBAC + project membership, deny by default |
| Tenancy | Application + DB + storage + jobs + search + AI + exports |
| Transport/storage | TLS; encryption at rest; private buckets |
| Secrets | Secret manager; never in repo or frontend |
| Files | Size/type limits, safe parsing, malware scanning, signed URLs |
| Audit | Append-only/tamper-evident for privileged actions |
| Backups | Automated, tested restore |
| Monitoring | Errors, auth anomalies, job failures, AI failures |
| Privacy | Inventory, purpose limitation, retention, vendor review; Moroccan law 09-08 / CNDP review before launch |
| Incident response | Triage, containment, recovery, communication |

**Not implemented in the prototype:** authentication, real authorization, encryption,
tenant isolation, file scanning, backups. Do not claim otherwise.

## 10. Production roadmap

1. Foundation: repo, CI, auth, orgs, DB, RLS, audit, storage.
2. Project core: portfolio, workspace, teams, phases, actions.
3. Document/workflow MVP: uploads, versions, taxonomy, checklist runs, alerts, validation.
4. Reporting/pilot: reports, exports, notifications, backup/restore, UAT.
5. AI assistance: gateway, extraction, summaries, evaluations.
6. Full modules: finance coordination, external collaboration, integrations.
7. Commercial readiness: onboarding, plans, metering, billing, compliance.

## 11. ADR summary

| ADR | Decision | Status |
|---|---|---|
| ADR-001 | Modular monolith before microservices | Proposed |
| ADR-002 | Shared PostgreSQL + RLS baseline | Proposed |
| ADR-003 | Business-level automation catalogue, no client n8n | Confirmed direction |
| ADR-004 | Internal AI gateway, provider-agnostic | Proposed |
| ADR-005 | SPA prototype now, Next.js/SSR later if needed | Accepted for prototype |
| ADR-006 | Append-only audit of consequential actions | Proposed |

# Synapse V2 — Implementation Report

**Date:** 10 December 2026
**Status:** implementation complete and verified (typecheck clean, production build passes)
**Scope:** additive evolution of the existing Synapse OS prototype (`app/`). No existing route, tab or behaviour was removed or redesigned.

---

## 1. Purpose and constraints

V2 adds, without replacing V1:

- Field Agent Workspace (`/field`)
- Participant Workspaces (`/participants`)
- Financial & Administrative Coordination (`/finance`)
- New AI operational-intelligence tasks (report interpretation, issue classification, duplicate detection, department recommendation, executive summary, operational report drafting)
- Organization-wide coordination: site visits, daily field reports with multiple observations, evidence, verifications, invoices, payment requests with missing-document checks, reminders and escalations
- Notification wiring for the new V2 record types, gated by new Settings notification preferences

Hard constraints (from the V2 brief and the preservation matrix):

- All new data, AI output, automations and reports are simulated/deterministic and clearly labelled. No external API, n8n, Notion, Supabase, payment provider or authentication service is connected; all integrations remain `connected: false`.
- AI never approves. Accept = create a draft. Role/participant switching remains an explicitly-labelled demo preview.
- Additive only: all 15 V1 pages, their routes and their functionality are preserved.

## 2. Verified facts and evidence

- `npm run typecheck` (vendored Node): **clean, no errors**.
- `npm run build` (tsc -b && vite build): **passes** (2406 modules; only the pre-existing chunk-size warning).
- Browser route sweep (18 routes: /executive, /portfolio, /clients, /mandates, /projects/p-yasmina, /documents, /stakeholders, /workflows, /approvals, /field, /participants, /finance, /ai, /automation, /reports, /organization, /administration, /settings): all render, no Vite error overlay, no crash, no console errors.
- i18n key audit: all static `t('...')` keys used by the new/modified pages resolve in `en` and `fr` (only pre-existing V1 fallback keys remain, unchanged).

## 3. Files changed

| Area | File | Change |
|---|---|---|
| Types | `src/data/types.ts` | New types: Department, Participant, OrgMembership, ProjectMembership, SiteVisit, Observation, FieldReport, Evidence, Verification, Invoice, PaymentRequest, Reminder, Escalation; new union values (StakeholderType +subcontractor/consultant/fieldAgent; Notification +fieldReport/verification/payment/reminder/escalation; AITask +fieldReport/issue/duplicate/department/executive/operationalReport; AISuggestion.kind +issue/department/verification; ApprovalItem.kind +paymentRequest/verification; Settings +5 V2 notification preferences) |
| Seed | `src/data/seed/v2.ts` (new) | Fictional V2 data: 4 departments, 13 participants, 3 site visits, 2 field reports with observations, 3 evidence placeholders, 2 verifications, 3 invoices, 4 payment requests, 2 reminders, 2 escalations, 3 new automations (aut-field, aut-verify, aut-payment) |
| Seed | `src/data/seed/activity.ts` | Settings defaults extended with the 5 new V2 notification preferences |
| State | `src/state/AppState.tsx` | New reducer events (field-report-create, field-report-status, evidence-submit, verification-record, issue-create, issue-status, payment-request-create, payment-request-status, reminder-create, reminder-send, escalation-record, participant); `activeActor()`/`notified()` helpers; notification emitter for V2 types; `loadPersisted` merges settings defaults for previously stored state; new selectors (useOrgParticipants, activeParticipant, projectFieldReports, projectPaymentRequests, verifiedTargets, pendingPaymentApprovals, pendingVerifications) |
| Pages | `src/pages/Approvals.tsx` | Queue merges pendingPaymentApprovals + pendingVerifications; kind filters extended (paymentRequest/verification); decision handling for payment requests (approve / return for missing info) and verifications (pass/fail with comment) |
| Pages | `src/pages/AIWorkspace.tsx` | 6 new analysis tasks: interpret field report, classify issue, detect duplicates, recommend responsible department/participant, executive summary, operational report drafting; new source types (fieldReport, observation, issue) and suggestion kinds (issue, department) |
| Pages | `src/pages/FieldWorkspace.tsx` (new) | Site visits list, daily report submission form (title, summary, multiple observations with type/work status/responsible/due date), report list, evidence attach, verification of incomplete work, AI analysis button |
| Pages | `src/pages/Participants.tsx` (new) | Participant workspaces: per-participant work (tasks, actions, field reports, payments, documents) scoped by participant project memberships; participant switching stays a labelled preview |
| Pages | `src/pages/Finance.tsx` (new) | Payment requests (submit/review/approve/return for missing info/remind/escalate), invoices, reminders (send), escalation history; no money movement |
| Shell | `src/App.tsx`, `src/components/Layout.tsx` | New routes /field, /participants, /finance; new nav items (HardHat, UsersRound, Wallet icons) |
| Cross-links | `src/pages/Project.tsx` | Buttons to /field (with project query), /participants, /finance (with project query) next to the existing New action / Generate report / AI buttons |
| Executive | `src/pages/Executive.tsx` | New "Operational coordination chain" card: counts for recent field reports, incomplete work, open payment requests, scheduled reminders, open escalations, participants; links to /field, /finance, /participants |
| Organization | `src/pages/Organization.tsx` | New "Départements" tab: participant registry (switch preview) + department cards with member counts and focus |
| Portfolio | `src/pages/Portfolio.tsx` | New scope filter (All / Assigned to me, based on the active participant's project memberships); per-project field report count on project cards |
| Reports | `src/features/ReportStudio.tsx` | Two new report types: field operations (reports, observations, evidence, verifications, reminders) and payment coordination (requests, invoices, amount total, missing docs, escalations); payload extended with fieldReports/evidence/verifications/paymentRequests/invoices/reminders/escalations; existing 4 report types unchanged |
| Administration | `src/pages/Administration.tsx` | Feature flags added for field and participants (existing flags unchanged) |
| Settings | `src/pages/Settings.tsx` | 5 new notification preference toggles (field reports, verifications, payments, reminders, escalations) |
| i18n | `src/i18n/en.ts`, `src/i18n/fr.ts` | v2 dictionaries (nav, field, participants, finance, observationType, participantType, fieldReportStatus, paymentStatus, workStatus, aiTasks, aiDesc, chain, departments), organization notification labels/descriptions, portfolio scope labels |

## 4. Feature notes

### Field Agent Workspace (`/field`)
- Site visits are listed; each visit can open the daily report form. A report requires a title and at least one observation with a title. Observations carry a type (work-completed, unfinished-work, problem, delay, commitment, follow-up), a work status (complete/incomplete/not-applicable) and an optional responsible party and due date.
- Reports can be analysed with the simulated AI; contextual actions exist for evidence submission and verification of work previously reported incomplete.
- All photos are placeholders (file name + caption only); no binary storage.

### Participant Workspaces (`/participants`)
- Lists participants (clients, contractors, suppliers, subcontractors, architects, engineers, consultants, field agents, Synapse staff, owner) with their projects, tasks, actions, field reports, payments and documents, filtered to the participant's project memberships.
- Switching the active participant (e.g. from the Organization "Départements" tab or the Executive chain card) is a preview and does not authenticate anyone.

### Financial & Administrative Coordination (`/finance`)
- Payment requests: submit with amount, due date and supporting documents; review states: submitted, in-review, missing-info, approved, recorded. Missing supporting documents block approval ("return for missing info"). Enforcement: a payment request with missing docs cannot transition to `approved` (reducer guard in the `payment-request-status` handler), the Finance review modal hides the "Approve for record" button while docs are missing, and the Approvals decision handler refuses approval for such requests. Approving for record only records the administrative decision (seed note: "no payment executed").
- Invoices (amount, vendor, due date, supporting document links), reminders (scheduled/sent with notes) and escalation history are displayed.

### Notifications
- New notification types: fieldReport, verification, payment, reminder, escalation. They are emitted on the corresponding transitions (submission, verification outcome, payment request status change, reminder send, escalation record).
- Settings → Notifications gained 5 toggles that gate these new V2 notification types. Existing notification behaviour is unchanged.

### AI
- 6 new tasks, deterministic and simulated, each with its own description (`v2.aiDesc`) and suggested sources. Existing 6 V1 tasks are unchanged. AI output never approves anything; accept still means "create a draft".

### Reports
- New "field operations" and "payment coordination" report types in the ReportStudio catalogue, with per-project rendering (counts, observation table, verification list, payment request summary, missing docs, escalation history).

## 5. Invariants (all verified in code)

1. All 15 V1 pages remain reachable; no route/tab/report/document/project asset deleted.
2. AI remains deterministic, simulated and labelled; accept = draft; dismiss/accept paths unchanged.
3. All integrations remain `connected: false`; no external service is referenced as connected.
4. All new financial records are illustrative; no transfer/payment execution is represented.
5. Role/participant switching is an explicitly labelled demo preview.
6. Production tenancy/permission/file-storage/audit-immutability are described as production requirements, not implemented facts.
7. The Yasmina Garden dataset and its source-observed / illustrative distinction are unchanged.

## 6. Known gaps / not implemented (honest)

- Clients and Mandates pages were not given new cross-links to field reports/payment requests (the matrix listed this as an extension; it was not implemented).
- The Portfolio "assigned to me / my site visits" filter was implemented as a scope filter ("Assigned to me") based on participant project memberships; per-project "my site visits" filtering is not.
- The Field Workspace daily-report submit path was code-verified (validation + dispatch of `field-report-create`) but the full browser submit interaction was not re-verified in the final pass (the modal was opened and its fields exercised earlier).
- Notification preference gating for the 5 new V2 types is implemented and typechecked; its runtime effect was not re-tested end-to-end in the final pass.
- Pre-existing V1 i18n fallback quirks (`empty.noProject`, etc.) were left untouched.

## 7. Pending decisions (owner)

None required for the implementation to stand, but the following were observed as design choices that may need owner confirmation:

- V2-Q1..V2-Q5 open decisions from the matrix still apply (participant dashboards are previews; payment approvals are illustrative; photos stay placeholders).
- Whether Clients/Mandates cross-links should be added is an open extension item.

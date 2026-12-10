# Synapse OS — Complete Application Content Explanation

**Purpose:** a product-level guided tour of everything the interactive Synapse prototype actually contains — every page, every record, every interaction, every role, and every gap. Written for the person presenting the software to the CEO, not for a developer.

**Method:** read-only inspection of the running application's source and seed data on 09 December 2026. No code, data, configuration or running process was modified. All file references are relative to `~/Agent-Workspaces/Synapse-SaaS-Prototype/app/` and use `file:line` form.

**Important verification note:** the dev server was reachable and visually checked earlier in this session (all 15 routes rendered, no console errors, no error overlays, Yasmina Garden visible, EN/FR working). At the time of this deeper read-only review the local dev server was stopped, so the page-level detail below comes from the source of truth in `src/` rather than a fresh browser session. Numbers that depend on the browser clock assume **09 December 2026**.

---

## How to read this document: truth status

Synapse deliberately separates what is real evidence from what is demonstration material. The same convention is used here:

| Label | Meaning |
|---|---|
| **[CONFIRMED]** | Agreed direction in the Master Blueprint (`00-governance/source-blueprint-en.extracted.txt`), e.g. “build the full product, not only a checklist”. |
| **[SOURCE OBSERVED]** | Visible in the supplied Yasmina Garden brochure *as described by the blueprint* — the brochure PDF itself is **missing** from the environment (`00-governance/SOURCE_REGISTER.md:44-60`). |
| **[PROPOSED]** | A design suggestion awaiting CEO validation (lifecycle stages, role matrix, module map). |
| **[ILLUSTRATIVE]** | Fictional demonstration data created for the prototype. No value is a confirmed Synapse operational fact (`src/data/seed/index.ts:14-20`, `engagement.ts:4-10`, `finance.ts:4-8`, `stakeholders.ts:4`). |
| **[SIMULATED]** | A local, scripted behaviour with no external service behind it (AI, automations, uploads, approvals, tenant/role switching). |

**What the application is:** a high-fidelity, bilingual, interactive **front-end prototype** of a multi-project operations platform. React 18 + Vite 6 + TypeScript + Tailwind 4. All data is seeded in `src/data/seed/`, all mutations are local reducer events in `src/state/AppState.tsx`, and all state is saved in the browser under `localStorage['synapse-os-demo-v1']` (`AppState.tsx:21,653-660`). There is **no backend, no authentication, no database, no AI provider, no n8n, no file storage, no external calls** (`src/pages/Administration.tsx:41-47`, `src/i18n/en.ts:986,999`).

---

# 1. The global shell (present on every page)

Defined mainly in `src/components/Layout.tsx`.

**Sidebar** (`Layout.tsx:141-183,238-345`)
- Brand **SynapseOS — Project Operations & Intelligence**, linking to `/executive`.
- **Organization switcher**: lists 3 tenants — *Synapse Advisory* (source organization, plan “Internal · Production candidate”), *Meridian Development Group* (demo tenant, Professional) and *Atlas Hospitality Holdings* (demo tenant, Starter). Selecting one dispatches `organization`, shows a toast, and navigates to `/executive`. The prototype explicitly says this “is not a security control” (`Layout.tsx:432-434`).
- **Search** button / ⌘K–Ctrl+K command palette (`Layout.tsx:688-891`). It is a real local navigation palette: it finds pages, projects, clients, mandates, the first 12 documents and people, supports arrow keys + Enter, and navigates. It does **not** search register contents, audit trails or document text.
- Four navigation groups: **Overview** (Executive, Portfolio, Clients, Mandates), **Operations** (Documents, Stakeholders, Workflows, Approvals), **Intelligence** (AI, Automation, Reports & audit), **Governance** (Organization, Administration, Settings). Only Approvals and Documents show live count badges (`Layout.tsx:126-133`).
- Footer: amber **Interactive prototype** notice, a user card that always navigates to `/settings`, and `v1.0 · Illustrative data`.

**Header** (`Layout.tsx:186-215`)
- Breadcrumb “organization / current page”.
- **Project quick switcher** of the current tenant's projects (selecting one opens its workspace), search button, **EN/FR language toggle**, **notification bell**, and a **user menu**.
- Notification bell shows the unread count; dropdown lists the first 8 notifications with type labels and relative times; “Mark all read” and per-item click mark them read and navigate to the linked page. The footer action labelled “View all” actually goes to `/approvals`, not to a notification centre (`Layout.tsx:616-624`).
- Under the header: **Demonstration environment** banner with “Simulated” and “Illustrative data” badges (`Layout.tsx:445-460`).
- User menu links to Organization/Settings and contains **Reset demo data**, which resets immediately without confirmation (`Layout.tsx:668-676`).
- Footer: “Synapse Advisory · Internal prototype”, “Frontend-only prototype · v1.0”.

**Shared UI behaviour** (`src/components/ui.tsx`): cards and badges are display-only; modals close via backdrop, X or Escape; toasts appear bottom-right and disappear after 3.8 seconds; tabs are caller-controlled. Route changes have a short fade/slide (`src/components/Animated.tsx:7-19`).

**Routing** (`src/App.tsx:29-49`): `/` redirects to `/executive`; there are 15 real pages; unknown URLs show a Not Found page. Project tabs are deep-linkable with `?tab=<id>`.

---

# 2. Every page in detail

All values below are **seed values** for the default tenant (`org-synapse`) and the default project (`p-yasmina`). A previously used browser may show locally changed values because state is persisted.

## 2.1 Executive overview — `/executive`

**Purpose.** The CEO's landing view: one screen to see portfolio health, operational load, alerts and decisions awaiting a person. Header: “Portfolio command center” — *“One consolidated view of project health, operational load and decisions awaiting your approval.”* (`src/pages/Executive.tsx:111-115`).

**Six KPI cards** (`Executive.tsx:39-107,130-196`):

| KPI | Seed value | What it actually means |
|---|---|---|
| Active projects | **4** | Projects in Synapse Advisory: Yasmina Garden, Atlas Ridge Residences, Medina Courtyard Hotel, Anfa Business Park. Footer shows the org plan. |
| Clients & mandates | **4** / “5 active mandates” | Four fictional client entities; five mandates with status `active` (one of six is `proposed`). “Open profile” → `/clients`. |
| Portfolio health | **2/4** | 2 on track (Atlas, Anfa), 1 attention (Yasmina), 1 at risk (Medina), with a 50% bar. |
| Open actions | **12** | Non-done actions owned in this tenant; meta shows **3 overdue** (computed against today's date). |
| Deliverables in review | **5** | In-review documents **within the six most recently updated draft/in-review documents**; meta “7 drafts” counts all tenant drafts. This slice is an internal inconsistency — see §8.3. |
| Pending approvals | **12** | Four pending decisions plus eight in-review documents; meta “8 critical” (items whose displayed due date is already past). “View all” → `/approvals`. |

A violet notice states: **“Simulated — All portfolio metrics are illustrative demonstration data.”**

**Cards in display order** (`Executive.tsx:202-563`):
1. **Client & mandate portfolio** — links to client profiles; each row shows sector, mandate codes and project count; footer: “Fictional demonstration client — not a Synapse client record.”
2. **Actions requiring Synapse attention** — 5 rows: “Chase signed permit condition report” (Yasmina, 06 Dec), “Resolve overdue structural review before façade freeze” (Yasmina, 08 Dec), “Escalate heritage pre-consultation non-response” (Medina, 08 Dec), “Confirm BPE validation meeting with reviewer” (Yasmina, 10 Dec), “Submit building permit package” (Atlas, 10 Dec).
3. **Project phases** — bars for Planning 1 / Design 1 / Execution 1 / Handover 1; footer: “Proposed model — to validate with Synapse.”
4. **Outstanding deliverables** — 6 documents, e.g. “Site Progress Report — Week 49”, “Villa Type A — Architectural Package”, “BPE Validation Record — Block B”.
5. **Risks & decisions** — “3 open risks” (Yasmina structural, Atlas permit, Medina heritage) and “4 pending decisions” (Yasmina façade and shortlist, Atlas unit mix, Medina escalation).
6. **Project health** — one row per project with health badge, illustrative progress %, next milestone and owner; DEMO badges on the three demonstration projects.
7. **Priority alerts** — 5 derived alerts, all critical on 09 Dec: overdue actions and overdue tasks such as “Review hotel structural calculation note”.
8. **Awaiting your decision** — first 4 approval items with due dates and requesters; “View” → `/approvals`.
9. **Portfolio allocation** — a Recharts donut of **planned MAD by document category** (technical ~330M, permits ~94M, design ~64M, legal ~27M, finance ~24M). Footer: “Illustrative financial data — not Synapse records.”
10. **Upcoming milestones** — four, e.g. “Feasibility validation” 18 Dec, “Concept design complete” 20 Dec, “Block C completion” 20 Dec.
11. **Recent organization activity** — six newest audit events (document review requested, automation awaiting approval, version uploaded, decision approved, role updated, AI suggestion dismissed).

**Interactions.** All are navigation: links/buttons go to Portfolio, Clients, Approvals, Reports or a project's registers/planning/documents tab (e.g. `?tab=registers`). Charts have tooltips. **This page dispatches no state changes** (`Executive.tsx:117,120,149,191,406,458`). Every metric is read-only and derived from local data; alerts are computed by `derivedAlerts()` (`AppState.tsx:752-806`) as overdue actions/tasks plus open high-probability/high-impact risks.

## 2.2 Portfolio — `/portfolio`

**Purpose.** Compare every project in one place. Header: “Every project, its phase, health and next commitment — in one comparable view.” (`src/pages/Portfolio.tsx:59-66`).

**Controls.** Search by name, code or location; three dropdowns (phase, health, category); grid/table toggle; “Showing 4 of 4”; “Clear” filters. Note: “Illustrative progress. Select a row to open the workspace.” (`Portfolio.tsx:71-131`).

**Content.** In grid view each card shows code, a “Demonstration project · source-observed” or “Demo” badge, health/phase/category, summary, progress bar + %, next milestone with date, and project director with location. In table view: Project / Status / Code / Location / Progress / Target date / Open. Table footer shows total planned value ≈ **MAD 911M** across the four tenant projects, with an illustrative-data note (`Portfolio.tsx:205-258`).

**Interactions.** Filters, view toggle and navigation only — no dispatch, no create/edit, no modal. Empty state offers “Clear”.

## 2.3 Clients — `/clients` and `/clients/:clientId`

**Directory** (`src/pages/Clients.tsx:49-171`): header “Client directory — Fictional demonstration clients and the mandates Synapse coordinates for them.” Badges “4 clients” and “5 active mandates”; violet notice “Fictional demonstration client — not a Synapse client record.” Search and relationship-status filter. Cards for **Yasmina Garden Development** (mixed-use, 2 mandates, 1 project, contact Khalid Berrada), **Atlas Ridge Holding**, **Medina Heritage Hospitality**, **Anfa Business Park SA**. Each card → profile.

**Profile** (`Clients.tsx:173-362`): hero with sector, location, status, review dates and actions **Open mandate** and **Open** (first project); an **Engagement chain** strip (client → mandates → projects); **Relationship** panel with contacts and working `mailto:` links; **Mandates** list; **Linked projects**; **Key deliverables** drawn from linked projects' documents. Read-only except navigation and email links.

## 2.4 Mandates — `/mandates` and `/mandates/:mandateId`

**Directory** (`src/pages/Mandates.tsx:44-150`): “Mandate portfolio — Objectives, scope and status of the illustrative engagements behind each project.” Six mandates: `MND-YG-01 Development management & coordination` (active, Youssef Benali), `MND-YG-02 Funding coordination support` (active, Karim Haddad), `MND-AR-01 Design & permit coordination`, `MND-AR-02 Sales launch coordination — proposed`, `MND-MC-01 Feasibility & heritage coordination`, `MND-AB-01 Completion & handover supervision`. Search, status and client filters. Notice: “Fictional demonstration mandate — not a Synapse contract or commercial fact.”

**Profile** (`Mandates.tsx:152-353`): hero with status, client link, lead, next review date; engagement chain; **Objectives** + illustrative success measures; **Scope** + **Exclusions** (explicitly denying delegated contractual/financial authority); **Projects in this mandate**; **Assigned stakeholders**; **Key deliverables**; **Related decisions** (pending only). All read-only navigation.

## 2.5 Project detail — `/projects/:projectId`

**Purpose.** The operational workspace for one project. Header and ten tabs are in `src/pages/Project.tsx`.

**Header** (`Project.tsx:175-250`): back to portfolio; code `YG-24`, health **Attention**, phase **Execution**, badge “Source-observed project · illustrative data” and “Flagship demonstration journey”; name, location **El Ouidane · Marrakech**, owner Youssef Benali, target delivery **31 Jan 2028**, client and mandate links. Three actions: **New action** (opens a dialog on any tab), **Generate report** (switches to Reports tab), **AI workspace** (`/ai?project=p-yasmina`).

Four clickable mini-panels: **Project health 58%** (illustrative), **Next milestone** (“Main works — villa lots 1–2”, 15 Mar 2027), **Pending approvals 5** (2 decisions + 3 documents in review), **Open actions 6** (2 pending decisions). Tab badges: Documents 3, Registers 7, Workflows 2.

**All ten tabs** (`Project.tsx:65,252-511`):

| # | Tab | What it contains |
|---|---|---|
| 1 | **Overview** | Engagement context chain, stage track, violet **CEO demonstration journey** panel with step chips (Client profile, Mandate, Lifecycle, Stakeholders, Documents, Reports), Project summary with component badges (44 villas, Hotel, Commercial centre, Leisure & landscape), four metric buttons, Priority alerts, first 5 milestones, Key stakeholders, Recent activity. Amber note: “Progress is illustrative, not a confirmed completion figure.” |
| 2 | **Lifecycle** | `LifecycleBoard` — 8-stage proposed track, current stage **6 of 8 (Execution)**, gate to next stage, typical deliverables, accountable roles, coordination responsibilities, dependencies (task `t-y2` blocked by façade details), documents for the project. |
| 3 | **Planning** | `Planning` — 3 stat cards (2 overdue, 2 complete, 10 tasks), milestone plan with 6 milestones, operational task table with assignee/status dropdowns and **New task** dialog. |
| 4 | **Documents** | `DocumentLibrary` scoped to the project, with `?upload=1` auto-opening the upload dialog. |
| 5 | **Stakeholders** | `StakeholderDirectory` scoped to the project, adding the **Coordination map** panel. |
| 6 | **Financials** | Role-gated view: planned **450,000,000 MAD**, committed **217,600,000**, actual **117,700,000**, remaining **332,300,000**; bar chart planned/committed/actual by category; 7 budget lines with statuses; persistent “Illustrative data — not Synapse financial records” notice. Non-finance roles see “Restricted module”. |
| 7 | **Registers** | `Registers` with Actions / Issues / Risks / Decisions tabs (5 / 2 / 2 / 2 for Yasmina), detail modals, risk matrix, decision approve/reject. |
| 8 | **Workflows** | `WorkflowBoard` scoped to the project (read-only project name badge instead of selector). |
| 9 | **Activity** | Chronological audit list filtered by All / Human / AI / Automation / System; four seeded Yasmina events. |
| 10 | **Reports** | `ReportStudio` in compact mode: four report types, spinner → preview, Export JSON, Print. |

Tab state lives in the URL (`?tab=…`), so a link can open a specific tab directly; switching tabs clears `?upload=1` (`Project.tsx:73-93`). The **New action** dialog is mounted on every tab (`Project.tsx:513`).

## 2.6 Documents — `/documents`

**Purpose.** “A controlled library across projects: categories, versions, review states and access levels.” (`src/pages/Documents.tsx:7-21`). Thin wrapper around `src/features/DocumentLibrary.tsx`.

**Controls.** Search by title/tag; project selector (absent on the project-scoped tab); category selector (Design, Technical, Permits, Finance, Procurement, Reports, Validation, Legal & studies); status selector (Draft, In review, Approved, Superseded); **Add document**. Tenant scope shows “Showing 20 of 20” and “8 in review” on clean seed.

**List rows** (newest first): icon, title, category badge, violet **AI** badge when a classification suggestion exists, project, version, size, updated date, access icon/label, status badge, owner avatar. Example rows: “Site Progress Report — Week 49” (v1, 0.9 MB, 09 Dec, project team, Draft); “Villa Type A — Architectural Package” (v2, 18.2 MB, 08 Dec, In review, AI).

**Detail modal** (`DocumentLibrary.tsx:207-291`): status/category/access badges, “Illustrative” badge when tagged, description, six metadata fields (Owner, Updated, Current version, Size, Linked record, Tags), a violet **AI classification suggestion** block (“Simulated suggestion — a human must confirm the classification.”) with **Confirm classification**, and a **Version history** timeline (e.g. Master Plan Rev. C: v1 12 Sep “Initial master plan issue”, v2 24 Oct “Villa parcel adjustment”, v3 04 Dec “Commercial frontage revised and approved”).

**Actions and results.**
- **Request review** (draft/superseded) → status `in-review`; **Approve document** (in-review) → status `approved`; both add a toast and an audit event.
- **Confirm classification** → rewrites the label to “<category> · Confirmed by human reviewer” and writes an audit event.
- **Download** → downloads a **JSON of the metadata** while toasting “File download is not available in this prototype.”
- **Add document** → metadata-only document: status `in-review`, `v1`, size `1.0 MB`, owner Nadia El Amrani, tags `new`, `simulated-upload`, plus a v1 version record and audit event. No file bytes are uploaded.
- Access levels (project team / restricted / finance / external) are **displayed only**: “Access level is displayed for demonstration; real enforcement requires the backend.”

## 2.7 Stakeholders — `/stakeholders`

**Purpose.** “Clients, financiers, consultants, contractors and authorities across the portfolio.” (`src/pages/Stakeholders.tsx:7-21`) via `src/features/StakeholderDirectory.tsx`.

**Controls.** Search by name/company/role; type dropdown (Client, Investor, Bank, Architect, Engineering, Contractor, Supplier, Authority, Internal). Footer: “External access is scoped and expiring in production.”

**Project tab only:** a **Coordination map** — client → project director strip, then one tile per party showing role, first responsibility, Synapse counterpart and an action count (`StakeholderDirectory.tsx:37-88`).

**Cards and detail modal** (`StakeholderDirectory.tsx:161-314`): avatar, type badge, company, role, responsibilities, project badges, last contact and access level. The modal shows Responsibilities, Relationships (“Synapse counterpart”, “Coordinates with”, client link), Assigned deliverables (→ document library), Pending actions (→ registers), Email (`mailto:`), Phone (`tel:`), Projects, and a **Communication log** (e.g. “Weekly steering call — schedule and façade review”, 08 Dec 2026, Video call). **Copy email** uses the clipboard API. There is **no create/edit** of stakeholders and **no “log communication” action** — a dictionary string for it exists but is unused.

## 2.8 Workflows — `/workflows`

**Purpose.** “Configurable checklists and dated routines that turn procedure into traceable execution.” (`src/features/WorkflowBoard.tsx:102-124`).

**Three fixed templates** (`src/data/seed/workflows.ts:4-52`):
- **Daily operations routine** — daily, 9 items (8 required): review alerts, check overdue actions, incoming documents, naming/classification, human validation states, close actions with evidence, archive/version links, reminders (optional), controlled daily report.
- **Document intake control** — weekly, 6 required items: capture source/metadata, naming, version linkage, classification, technical review routing, review decision.
- **Milestone readiness gate** — per milestone, 5 items (4 required): documents approved, critical actions closed, stakeholder sign-off, financial status, readiness report (optional).

**Runs.** A project selector (global page) or project badge (project tab), template cards with “Start run”, a checklist card with progress and required/optional markers, and a run-history card. Clicking a checklist item dispatches `checklist`, writes an audit event and shows “Checklist updated”; a run is marked **completed** only when every required item is checked. **Start run** opens a modal with template, project, assignee and read-only item list; confirming creates a new dated run with all items unchecked. Notes state “Completion ≠ verification” and “Checking items changes demonstration state only.”

## 2.9 Approvals — `/approvals`

**Purpose.** “Document reviews and decisions requiring an authorised human. AI and automation never approve.” (`src/pages/Approvals.tsx:90-95`).

**Queue.** `pendingApprovals()` (`AppState.tsx:718-750`) returns four pending decisions plus eight in-review documents = **12 seed items**; decisions first, then documents. Filters: **All pending / Document review / Decision**. Each row shows type icon, title, kind badge, project, requester and due date. The right card **Recently decided** shows the two seeded approved decisions (`dec-b1` Accept Block A handover, `dec-y3` Confirm BPE validation approach for Block B). An amber note says approval authority is a formal grant in production and is only simulated here.

**Review flow** (`Approvals.tsx:200-331`): click **Review** → large modal with Project / Requested by / Approval step, then either document metadata (category, version, status, updated date, description, file placeholder) or decision Context / Recommendation / Options. Footer chooses **Approve** or **Reject**; both open a two-step confirmation with a comment field (rejection requires ≥3 characters). Confirming:
- document → status `approved` (approve) or `draft` (reject) + audit;
- decision → status `approved`/`rejected`, `decidedAt` = today, `decisionNote` = comment + audit;
item disappears from the queue; decisions appear in “Recently decided”. No real authorization occurs and there is no actual file.

## 2.10 AI workspace — `/ai`

**Purpose.** “Project-scoped analysis that prepares work for human review — never autonomous approval.” Eyebrow: **“Simulated AI · No model is connected. Outputs are scripted demonstrations generated from the local dataset.”** (`src/pages/AIWorkspace.tsx:306-311`).

**Left column.** Project selector; three mini stats (Progress, Open actions, Pending approvals — the last one actually counts in-review documents); six task buttons — **Summarise project, Review a document, Extract information, Identify risks, Suggest next actions, Draft operational report**; a free-text prompt box; **Generate analysis**. Violet note: “Accepting a suggestion creates a draft record. It does not approve anything.” **Recent AI runs** shows seeded `aih-1` (summary, accepted 1 / dismissed 1, 08 Dec) and `aih-2` (risks, accepted 1, 05 Dec).

**Result card.** A staged progress animation runs for ~1.8 seconds, then a structured result appears: violet **SIMULATED · simulation-v1** summary, **Findings** with tone icons (risk/warning/positive/neutral), **Suggested follow-ups** with priority badges, **Sources used** (document/task/risk/decision/milestone), amber “human review required” disclaimer. Example for *Summarise project* on Yasmina: “Yasmina Garden is in the Execution phase with an illustrative progress of 58%. 10 documents are held, 2 risks remain open and 13 operational items are outstanding.” Suggestion: “Close out 5 open actions before the next gate.” Sources: milestone `m-y3`, document `d-y1` Master Plan Rev. C, risk `r-y1`.

**Actions.** **Accept** creates a real Action record with `source: 'ai'`, owner = project owner, due date = today +14 days, priority from the suggestion, plus an `aiHistory` entry and audit `ai.suggestion.accepted`; the badge becomes “Draft created”. **Dismiss** adds an `aiHistory` entry and audit; badge becomes “Suggestion dismissed”. Changing project/task resets the result. **The free-text prompt is collected but never used** — typing in it does not change the output (`AIWorkspace.tsx:236,354,270`).

## 2.11 Automation — `/automation`

**Purpose.** “Synapse-managed automations, expressed in business terms. No workflow configuration is exposed.” (`src/pages/Automation.tsx:76-96`).

**Six automations** (`src/data/seed/automations.ts:4-71`): Document intake triage (on document added; human approval; active), Daily operations digest (weekdays 07:00 Casablanca; active), Deadline escalation (on overdue action; active), Approval router (on approval request; **attention**; human approval), Financial variance watch (monthly; **paused**; human approval), Milestone readiness check (5 days before milestone; human approval). Cards show purpose, trigger, last run, execution count, status and “Human approval” badge.

**Execution history** shows 7 seeded runs in a table (Automation / Scope / Started / Duration / Status), including a **failed** `ar-4` Approval router run with warning “Decision DEC-02 has no available approver…”. **Run history** opens a detail modal with status, duration, records processed, result summary, warnings and run ID; if an automation has no run, the UI fabricates a zero-duration “preview” object for display.

**Run simulation** opens a modal listing the automation's inputs (e.g. Document intake triage: Project, Document, Document taxonomy, Reviewer matrix), then a ~1.5 s staged progress animation, then creates a run record, an in-app notification and an audit event, and updates the automation's `lastRunAt`. Scripted summaries include “2 documents classified, 1 routed for technical review. 1 classification requires human confirmation.” Duration (1.2–3.8 s) and records processed (2–6) are **randomized**, despite copy calling runs “deterministic”. **No n8n workflow, agent or API is called** (`src/i18n/en.ts:731`). The “Business configuration” button only shows a toast.

## 2.12 Reports & audit — `/reports`

**Two tabs** (`src/pages/Reports.tsx:49-56`): **Report catalogue** and **Audit trail**.

**Catalogue** (`src/features/ReportStudio.tsx`): project scope selector and four report types — Project status report, Portfolio report, Daily operations report, Risk & issue report. Generating shows a 1.1-second spinner then an ephemeral preview watermarked **“ILLUSTRATIVE — DEMONSTRATION REPORT”**:
- *Project status* for Yasmina: health Attention, progress 58%, owner Youssef Benali, target 31 Jan 2028; milestones; 5 actions / 2 open risks / 2 pending decisions; pending approvals; financial totals.
- *Portfolio*: 4 active projects, 2 on track / 1 attention / 1 at risk, progress bars.
- *Daily operations*: last workflow runs (e.g. `run-y-daily` 3/9, `run-y-doc` 5/6).
- *Risk & issue*: risks with probability/impact and issues with status/severity.
**Export JSON** performs a real browser download of local data with an explicit disclaimer; **Print** calls `window.print()`. Reports are not saved anywhere.

**Audit trail** (`Reports.tsx:61-131`): searchable, origin-filterable table of Actor / Action / Target / Origin / Timestamp with ten seeded events (e.g. `ae1` Salma Ait Idir `document.review.requested` → BPE Validation Record — Block B, 09 Dec 08:22, human). Emails are masked. **Export JSON** downloads the current filtered audit data. Footer: “Audit events are append-only in production. This prototype keeps them in local state.” Bottom warning: “No report is an official Synapse record.”

## 2.13 Organization — `/organization`

**Five tabs** (`src/pages/Organization.tsx:82-92`):
- **Organization profile**: name Synapse Advisory, plan “Internal · Production candidate”, Casablanca, 9 members, 4 projects, 4 teams; right card is the **Demo role switcher** with all seven roles. Note: “In production, the server enforces every permission. UI affordances are not a security control.”
- **Teams**: Direction (lead Nadia, 3 members), Project Operations (lead Youssef, 5), Design & Technical (lead Leila, 1), Financial Coordination (lead Karim, 1). Read-only.
- **People**: 9 users with Name / Role / Email / Teams / “Active demo role” marker; “You” badge on Nadia; **Invite member** modal.
- **Roles & permissions**: the capability matrix (see §4).
- **Settings**: email notifications, approval notifications, weekly digest and week-start — the same preference fields as Settings page.

**Interactions.** Role buttons dispatch `role`, show a toast and change which capabilities are highlighted; settings toggles persist locally; **Invite member** validates an `@` in the email then only toasts “Invitation prepared locally — not sent” — no user or invite is created.

## 2.14 Administration — `/administration`

**Purpose.** Operator-experience mock. Eyebrow “Operator only”, badge “Frontend-only prototype”, amber notice that business users never see technical automation configuration (`src/pages/Administration.tsx:74-92`).

**Four tabs.**
- **Platform**: stats Tenants 3, Active users 13, Audit events 10, Automation runs 7; tenant table (Synapse Advisory 9 users, Meridian 2, Atlas H. 2); mini-stats Environment Demo, Prototype version 1.0.0, Last build “Seeded locally”, Tenant isolation “Production requirement”. Footer says tenant isolation is **not enforced** here.
- **Integrations**: five rows, all **“Not connected”** — AI provider, n8n/workflow engine, document storage, notification delivery, Synapse operator console.
- **Automation visibility**: all six automations listed with status; four **feature-flag** toggles (AI workspace, Automation simulations, Financial coordination, Operational workflows).
- **System activity**: up to eight audit events for the current tenant.

**Interactions.** Only the four toggles change component-local state and show a toast; they do not enable/disable any feature. Everything else is read-only. “About this prototype” shows a toast.

## 2.15 Settings — `/settings`

**Four cards** (`src/pages/Settings.tsx:36-112`):
1. **Interface language** — English (UK) / Français (MA) buttons and week-start selector.
2. **Notification preferences** — email notifications, approval notifications, weekly digest; note “All changes are stored in this browser only.”
3. **Demonstration controls** — **Reset demo data**, with warning “This cannot be undone in the current session.”
4. **About this prototype** — version 1.0.0, environment Demo, notification delivery unavailable, AI provider not connected; **Documentation** (toast only) and **Print** (real browser print).

Bottom notes: data stays in this browser; no analytics, telemetry or external calls. **Reset** restores the original seed state and role `owner`, discarding all locally created actions, AI drafts, automation runs, decisions, document changes, settings and audit entries.

---

# 3. Yasmina Garden — complete contents

## 3.1 Truth status

**[SOURCE OBSERVED]** only: the project is called **Yasmina Garden**, located in **El Ouidane · Marrakech**, and comprises **44 villas, a hotel, a commercial centre and leisure facilities**, with a site plan, plot schedule, villa plans, elevations and an investment/price presentation; Synapse is described as “Direction Pilotage et Opération” and “Coordination - Financement” (`00-governance/SOURCE_REGISTER.md:44-55`). **The brochure PDF itself is missing**, so exact typologies, plot counts, surfaces, prices, dates, budget and completion percentage must not be claimed.

**[ILLUSTRATIVE]** everything below: the client entity, both mandates, every date, number, person, document, register entry, financial amount and audit event. Seed file headers state this explicitly (`src/data/seed/index.ts:14-20`, `engagement.ts:4-10`, `finance.ts:4-8`). The `flagship: true` flag only marks the demo walkthrough; it is not a business fact.

## 3.2 Client and mandates

- **Client** `c-yasmina` — **Yasmina Garden Development**, sector “Mixed-use development”, location “El Ouidane · Marrakech”, status `active`, contact `s-yasmina-client` (Khalid Berrada) (`engagement.ts:13-31`). The record itself says: fictional client entity linked to the source-observed project; engagement history illustrative.
- **Mandate** `md-y1` / **MND-YG-01** — “Development management & coordination”, active, lead Youssef Benali, start 15 Aug 2024, next review 18 Dec 2026, linked project `p-yasmina`; exclusions deny delegated contractual/financial authority (`engagement.ts:83-114`).
- **Mandate** `md-y2` / **MND-YG-02** — “Funding coordination support”, active, lead Karim Haddad, start 10 Jan 2025, next review 19 Dec 2026 (`engagement.ts:115-137`).

## 3.3 Project information and lifecycle

`p-yasmina` / **YG-24** — phase **Execution**, health **Attention**, progress **58%** (illustrative), owner Youssef Benali, start 01 Sep 2024, target delivery **31 Jan 2028**, next milestone `m-y3`, `flagship: true` (`projects.ts:5-32`). The project page footer states: “Project information combines source-observed elements (components, location) with illustrative demonstration data.”

**Proposed 8-stage lifecycle** (`src/data/seed/lifecycle.ts:8-75`; PROPOSED, to validate): intake → definition → planning → design → procurement → execution → handover → closed. Yasmina sits at **stage 6 of 8 (Execution)**. Stage summary: “Works supervision, document control, validation and weekly reporting.” Gate to next stage: “Package complete and validation records signed.” Typical deliverables: “Site progress report”, “Validation record”. Accountable roles: “Project administrator · main contractor”.

## 3.4 Milestones and progress (`projects.ts:180-186`)

| ID | Milestone | Date | Status | Progress |
|---|---|---|---|---|
| m-y1 | Design development complete | 30 Oct 2026 | Done | 100% |
| m-y2 | Permit approvals | 20 Nov 2026 | Done | 100% |
| m-y3 | Main works — villa lots 1–2 | 15 Mar 2027 | In progress | 42% |
| m-y4 | Hotel structure topping out | 30 Jun 2027 | Upcoming | 8% |
| m-y5 | Commercial centre fit-out | 15 Sep 2027 | Upcoming | 0% |
| m-y6 | Handover & closeout | 31 Jan 2028 | Upcoming | 0% |

## 3.5 Tasks (`src/data/seed/tasks.ts:5-62`)

Ten tasks; the only dependency in the whole seed is `t-y2` blocked by `t-y1`.

| ID | Task | Owner | Due | Priority | Status / progress |
|---|---|---|---|---|---|
| t-y1 | Finalise Villa Type A façade details | Leila Mansouri | 12 Dec | high | in-progress / 65% |
| t-y2 | Review hotel structural calculation note | Leila Mansouri | 07 Dec | critical | blocked / 20% (depends on t-y1) |
| t-y3 | Confirm contractor prequalification shortlist | Youssef Benali | 14 Dec | high | in-progress / 40% |
| t-y4 | Update plot schedule after Master Plan Rev. C | Sara Bennis | 08 Dec | medium | todo / 0% |
| t-y5 | Prepare funding coordination pack | Karim Haddad | 17 Dec | high | todo / 10% |
| t-y6 | Validate BPE record — Block B | Salma Ait Idir | 11 Dec | critical | in-progress / 55% |
| t-y7 | Coordinate landscape irrigation specifications | Leila Mansouri | 22 Dec | medium | todo / 0% |
| t-y8 | Close out permit conditions | Salma Ait Idir | 28 Nov | medium | done / 100% |
| t-y9 | Issue weekly site progress report | Sara Bennis | 05 Dec | medium | done / 100% |
| t-y10 | Review hotel FF&E concept package | Leila Mansouri | 15 Jan 2027 | low | todo / 0% |

On 09 Dec, `derivedAlerts()` flags t-y2 (critical) and t-y4 (medium) as overdue.

## 3.6 Documents and versions (`src/data/seed/documents.ts`)

Ten Yasmina documents:

| ID | Title | Version | Status | Access | Owner | Updated |
|---|---|---|---|---|---|---|
| d-y1 | Master Plan — Rev. C | v3 | Approved | Project team | Leila Mansouri | 04 Dec |
| d-y2 | Villa Type A — Architectural Package | v2 | In review | Project team | Leila Mansouri | 08 Dec |
| d-y3 | Hotel — Structural Calculation Note | v1 | In review | Project team | Leila Mansouri | 06 Dec |
| d-y4 | Site Development Permit | v1 | Approved | Restricted | Salma Ait Idir | 20 Nov |
| d-y5 | Q4 Funding Coordination Summary | v1 | Draft | Finance only | Karim Haddad | 07 Dec |
| d-y6 | Contractor Prequalification — Lots 1–3 | v1 | Draft | Restricted | Youssef Benali | 05 Dec |
| d-y7 | Landscape & Leisure Concept | v2 | Approved | Project team | Leila Mansouri | 28 Nov |
| d-y8 | Site Progress Report — Week 49 | v1 | Draft | Project team | Sara Bennis | 09 Dec |
| d-y9 | BPE Validation Record — Block B | v1 | In review | Restricted | Salma Ait Idir | 08 Dec |
| d-y10 | Villa Type B — Elevations | v1 | Superseded | Project team | Leila Mansouri | 15 Oct |

AI classification suggestions exist on d-y2 (“Design package · Villa typology”), d-y3 (“Technical note · Structural”) and d-y9 (“Validation record · Requires authorised sign-off”) — all scripted. Version history exists for 11 records (`documents.ts:235-245`), notably Master Plan Rev. C: v1 12 Sep “Initial master plan issue”, v2 24 Oct “Villa parcel adjustment”, v3 04 Dec “Commercial frontage revised and approved”; Villa Type A: v1 15 Nov, v2 08 Dec “Cladding details updated”. Document text links to DEC-01/DEC-02, ISS-01 and T-06/T-08 labels that do not literally match seeded IDs — see §8.3.

## 3.7 Stakeholders and responsibilities (`src/data/seed/stakeholders.ts:5-186`)

| Person / entity | Type | Responsibility (illustrative) | Synapse counterpart |
|---|---|---|---|
| Khalid Berrada — Yasmina Garden Development | Client | Validate mandate objectives/scope; approve tender and handover recommendations | Youssef Benali |
| Salma Bensaid — Banque de Financement Régional | Bank | Illustrative disbursement schedule (mandate MND-YG-02); reports to the client contact | Karim Haddad |
| Yasmine El Fassi — Atelier Meridien Architecture | Architect | Issue and update design packages | Leila Mansouri |
| Hassan Ouazzani — BET Structura Ingénierie | Engineering | Structural calculations and roof load clarification | Leila Mansouri |
| Marc Delacroix — Sotravo Construction | Contractor | Main contractor; **no approval authority in this prototype** | Youssef Benali |
| Nadia Amrani — GreenScape Leisure | Supplier | Landscape and irrigation specification | Leila Mansouri |
| Rachid El Mansour — Commune d'El Ouidane | Authority | Permit conditions issued 20 Nov | Salma Ait Idir |
| Groupe Al Amane | Investor | Quarterly investor update; **not an approver** | Nadia El Amrani |

Communication log examples: “Weekly steering call — schedule and façade review” (08 Dec, video call), “Q4 disbursement schedule” (05 Dec, email), “Roof load case clarification requested” (07 Dec, email), “Permit conditions issued” (20 Nov, letter). Access levels range from full/shared to restricted; external access would expire in production but is not enforced here.

## 3.8 Approvals and visa statuses

Seed Yasmina approval queue: decisions `dec-y1` (Villa Type A façade for tender, due 12 Dec) and `dec-y2` (contractor shortlist, due 16 Dec), plus in-review documents **d-y2, d-y3, d-y9**. Already decided: `dec-y3` — “Confirm BPE validation approach for Block B”, **approved 27 Nov** with note “Approved. Dual confirmation required for BPE states.” Document statuses use Draft → In review → Approved/Superseded; BPE validation (d-y9) is explicitly “Requires authorised sign-off”. Approving or rejecting here changes only local status and audit records.

## 3.9 Actions, task registers and compliance/procurement

Six Yasmina actions (`registers.ts:5-34`): `a-y1` resolve overdue structural review (critical, in-progress, linked d-y3), `a-y2` chase signed permit condition report (critical, open, linked d-y4 + authority), `a-y3` confirm BPE validation meeting (high, open, linked d-y9), `a-y4` request updated funding schedule (high, in-progress, linked d-y5 + bank), `a-y5` archive superseded Villa Type B elevations (medium, done), `a-y6` prepare weekly progress report (medium, open, linked d-y8).

**Issues** (`registers.ts:88-102`): `i-y1` missing roof load case (high, investigating), `i-y2` plot schedule inconsistent with Master Plan Rev. C (medium, open — three boundaries mismatch), `i-y3` superseded villa elevations still referenced (low, mitigated).

**Risks** (`registers.ts:126-145`): `r-y1` hotel structural review delays façade freeze (high/high, open), `r-y2` funding disbursement timing (medium/high, monitoring — explicitly illustrative, not a confirmed financial position), `r-y3` contractor prequalification pool too narrow (medium/medium, open), `r-y4` permit condition close-out slippage (low/high, monitoring).

**Decisions** (`registers.ts:174-206`): `dec-y1` and `dec-y2` pending with recommendation and options; `dec-y3` approved.

**Compliance / procurement** is represented by document intake workflow items, BPE validation records, contractor prequalification document and decision, and finance “Studies & coordination” lines — there is no dedicated compliance-certificate or tender module.

## 3.10 Budget and cost information (`src/data/seed/finance.ts:10-17`)

All amounts **fictional MAD**, explicitly “not confirmed financial records”:

| Line | Planned | Committed | Actual | Status |
|---|---|---|---|---|
| Land & permitting | 38,000,000 | 37,200,000 | 36,800,000 | Paid |
| Villa construction | 210,000,000 | 118,400,000 | 62,300,000 | Committed |
| Hotel construction | 120,000,000 | 41,500,000 | 8,700,000 | Committed |
| Commercial centre | 28,000,000 | 6,800,000 | 1,200,000 | Planned |
| Leisure & landscape | 18,000,000 | 4,100,000 | 900,000 | Planned |
| Studies & coordination | 12,000,000 | 9,600,000 | 7,800,000 | Invoiced |
| Contingency | 24,000,000 | 0 | 0 | Planned |
| **Total** | **450,000,000** | **217,600,000** | **117,700,000** | — |

## 3.11 Workflows, automations, reports and audit

**Workflow runs:** `run-y-daily` (09 Dec, Salma Ait Idir, 3 of 9 items done) and `run-y-doc` (08 Dec, 5 of 6 done) (`workflows.ts:55-89`).

**Automation runs** (`automations.ts:74-118`): `ar-1` Document intake triage — **awaiting approval**, 3 records, warning “BPE record classification requires authorised confirmation”; `ar-2` Daily digest — completed, 7 records; `ar-3` Deadline escalation — completed, 2 records; `ar-4` Approval router — **failed**, warning “Decision DEC-02 has no available approver”; `ar-7` Financial variance watch — completed, “No variance above threshold. Report archived.”

**Reports:** the Report Studio can generate four report previews scoped to Yasmina; the seeded audit event `ae10` references a “Financial coordination report” exported 02 Dec by Karim Haddad (a label, not a stored report file).

**Audit events tied to Yasmina** (`activity.ts:36-85`): `ae1` document review requested (d-y9), `ae2` automation awaiting approval (aut-doc), `ae3` version uploaded (d-y2), `ae7` financial record viewed (f-y2), `ae8` task status updated (t-y8), `ae9` project updated (p-yasmina), `ae10` export generated (finance report). `ae6` references AI id `ai-2026-12-08`, which is **not** present in `aiHistory` — a data inconsistency.

**AI history:** `aih-1` summary run 08 Dec (1 accepted, 1 dismissed) and `aih-2` risks run 05 Dec (1 accepted, 0 dismissed) — both project `p-yasmina`.

---

# 4. Complete user journey — what actually happens on screen

1. **Open the dashboard** — `http://127.0.0.1:5173/` redirects to `/executive`. The portfolio command center appears with six KPIs, alerts and a “Simulated” notice. Every number is read-only; nothing here mutates state.
2. **Select a project** — click the Yasmina Garden row in “Project health” → `/projects/p-yasmina`, Overview tab. The header shows code, health, phase, 58% and the flagship journey panel. The URL carries the project ID.
3. **Inspect project information** — the Engagement context strip links to the client profile and both mandates; the Overview summary lists the source-observed components and four metric buttons. The Lifecycle tab shows stage 6 of 8 and the gate to the next stage.
4. **Open a document** — click the Documents tab (or “Documents in review”) → the project-scoped library. Click “Villa Type A — Architectural Package” → modal with metadata, AI suggestion and version history; the “Confirm classification” button changes the label and appends an audit event.
5. **Review an approval** — sidebar Approvals (badge 12) → queue; click Review on “BPE Validation Record — Block B” → modal; choose Approve, type a comment, confirm → the document status changes, the item leaves the queue, a toast appears and an audit event is written.
6. **Create or update an action** — project → Registers → “New action” → dialog with title, owner, due date, priority and linked document → confirm; the action appears at the top of the register and in “Open actions”; “Mark complete” toggles it and writes an audit event. Planning tab similarly lets you change a task's status/assignee or create a task.
7. **Inspect stakeholders** — Stakeholders tab → Coordination map and cards; click Khalid Berrada → modal with responsibilities, counterpart, deliverables, pending actions, communication log and `mailto:`/`tel:` actions. “Copy email” uses the clipboard.
8. **Run a workflow** — Workflows tab → “Start run” on Daily operations routine → choose assignee → confirm; a new 9-item run appears; checking items updates progress and, when all required items are checked, the run becomes “Completed”.
9. **Use the AI workspace** — header “AI workspace” or sidebar AI → select “Identify risks” → **Generate analysis** → a 5-step progress animation → structured findings and a suggestion. **Accept** creates an Action with `source: 'ai'` due in 14 days and an audit event; **Dismiss** only records the dismissal. A toast confirms either.
10. **Review an automation run** — sidebar Automation → card “Document intake triage” → “Run history” → modal showing status, duration, records processed, warning and run ID. “Run simulation” animates and creates a new run plus a notification. Nothing external executes.
11. **Open a report** — Reports & audit → Report catalogue → “Project status report” → spinner → preview with the illustrative watermark; **Export JSON** downloads local data; Print opens the browser print dialog. Switch to **Audit trail**, filter by origin “AI” and export.
12. **Switch language or tenant** — header EN/FR toggle instantly changes all UI strings and seed labels, persisted in the browser; the sidebar organization switcher moves to Meridian or Atlas and resets the current project. Neither is a security control.
13. **Return to the portfolio** — “Back to portfolio” → `/portfolio`; cards and table reflect all local changes (e.g. new actions, approved documents) because everything reads the same persisted state.
14. **Reset if needed** — Settings → Demonstration controls → Reset demo data → confirm modal → original seed restored, role back to owner.

---

# 5. Roles and permissions

## 5.1 The seven roles (`src/data/types.ts:106-114`, `src/pages/Organization.tsx:35`)

| Role | Label | Who is seeded with it | What it represents |
|---|---|---|---|
| `owner` | Organization owner / CEO | Nadia El Amrani | Organization-wide oversight, user administration, delegated approvals; default demo identity and default role. |
| `org-admin` | Organization administrator | *No seeded user* | Would manage users, teams, settings and shared templates. |
| `project-director` | Project director | Youssef Benali, Omar Tazi, Thomas Roux | Manages assigned projects, registers, approvals and reports within authority. |
| `project-admin` | Project administrator | Salma Ait Idir, Sara Bennis, Amine Cherkaoui, Fatima Zahra Idrissi | Runs routines, maintains records, processes documents, coordinates actions. |
| `finance` | Finance coordinator | Karim Haddad | Authorized financial records and reports. |
| `reviewer` | Technical reviewer | Leila Mansouri | Reviews assigned documents, submits comments. |
| `auditor` | Auditor · read-only | Rachid Alaoui | Reads permitted records and audit trails. |

## 5.2 Capability matrix shown in Organization → Roles & permissions (`Organization.tsx:36-47`)

| Role | View | Create | Edit | Approve | Export | Administer |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| Owner / CEO | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Organization administrator | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Project director | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Project administrator | ✓ | ✓ | ✓ | — | ✓ | — |
| Finance coordinator | ✓ | ✓ | ✓ | — | ✓ | — |
| Technical reviewer | ✓ | — | ✓ | — | — | — |
| Auditor · read-only | ✓ | — | — | — | ✓ | — |

## 5.3 What the role actually changes

Switching a role in Organization → Profile (or seeing its badge in People) changes: which row of the matrix is highlighted, the “Active demo role” badges next to members, the capabilities shown in the active-role card, and the visible financial tab (the Financials tab is the **only** functional UI gate: `['owner','org-admin','finance','project-director'].includes(role)` at `Project.tsx:166`). It does **not** disable any create/edit/approve button anywhere else, and it does not change what data is readable.

**Permissions are not enforced.** There is no `can()` helper, no route guard, no button gating by role, no server-side check. The UI says so itself: “In production, the server enforces every permission. UI affordances are not a security control” (`en.ts:844`) and “Preview how capabilities change by role. This does not authenticate you” (`en.ts:857`). The “Operator only” Administration page is reachable by every role. In short: the role feature is a **representation of the intended model**, useful for explaining governance to the CEO, but it is not an authorization system.

---

# 6. AI and automation — exactly what they do

## 6.1 AI workspace

- **Input:** the selected project's local records — documents, open risks, non-done actions and tasks, pending decisions, next milestone, project progress and phase (`AIWorkspace.tsx:63-68`). The free-text prompt is **not** an input to the result.
- **Process:** a `useSimulatedTask` progress animation with five labelled steps (Project scope, Sources, Findings, Suggestions, Human review required) over 1.8 seconds (`Animated.tsx:126-166`). No network request exists anywhere in `src`.
- **Output:** a scripted, bilingual structured result built by `buildAnalysis()` (`AIWorkspace.tsx:62-223`). Six task variants: summary (counts and schedule position), document review (completeness, clauses to verify, classification), extraction (identifiers, commitments, ambiguities), risks (real probability/impact/mitigation text from the seed), actions (high/critical task counts, decisions) and report draft (planning, governance, delivery). Every result cites local “Sources used”.
- **What the user can do:** accept a suggestion (creates a real Action with `source:'ai'`, owner = project owner, due +14 days, priority from suggestion, an `aiHistory` entry and an audit event) or dismiss it (history + audit only). The UI states accepting is a draft for human validation, not an approval.
- **Real AI service?** No. Badge “Simulated AI / simulation-v1”; copy: “No model is connected. Outputs are scripted demonstrations generated from the local dataset” (`en.ts:660`). Accepted AI-created actions keep the English title in both locales (`AppState.tsx:419`).

## 6.2 Automation

- **Input:** one of six predefined automation definitions with a trigger, purpose, category and input list (e.g. “Action register, Escalation threshold, Recipients”).
- **Process:** “Run simulation” animates four steps over ~1.5 seconds, then the reducer creates a run with a **fixed summary per automation ID**, randomized duration and record count, an in-app notification, an audit event (`origin:'automation'`, actor `system`) and updates `lastRunAt`.
- **Output:** a run record with status `completed` or `awaiting-approval` (if human approval is required), a result summary, and sometimes a warning (e.g. “BPE record classification requires authorised confirmation”, “DEC-02 has no available approver”). Seeded runs include a failed `ar-4`.
- **What the user can do:** filter automations, open run history and detail modals, choose a project scope, and run a simulation. There is no way to approve an automation's awaiting-approval result on this page; approvals for documents and decisions are handled on the Approvals page. “Business configuration” only shows a toast.
- **Real execution?** No workflow engine, n8n, agent, email or API is called. Copy: “Simulated execution — no n8n workflow, AI agent or external API was called” (`en.ts:731`). Copy calling runs “deterministic” conflicts with the randomized duration/record counts (`AppState.tsx:516,519`).

---

# 7. The data inside the application

## 7.1 Inventory (all seeded in `src/data/seed/`)

| Collection | Count | Notes |
|---|---:|---|
| Organizations | 3 | Synapse Advisory + two demo tenants |
| Users | 13 | 9 in Synapse Advisory |
| Teams | 6 | 4 in Synapse Advisory |
| Clients | 4 | all fictional |
| Mandates | 6 | 5 active, 1 proposed |
| Projects | 7 | 4 in Synapse Advisory; Yasmina is the flagship |
| Milestones | 24 | 6 for Yasmina |
| Tasks | 30 | 10 for Yasmina |
| Documents | 26 | 20 in Synapse Advisory; 10 for Yasmina |
| Document versions | 22 | 11 for Yasmina |
| Stakeholders | 14 | 8 linked to Yasmina |
| Actions | 16 | 6 for Yasmina |
| Issues | 7 | 3 for Yasmina |
| Risks | 9 | 4 for Yasmina |
| Decisions | 6 | 3 for Yasmina; 2 approved overall |
| Financial records | 23 | 7 for Yasmina; all fictional MAD |
| Workflow templates / runs | 3 / 5 | 2 runs for Yasmina |
| Automations / runs | 6 / 7 | 5 runs for Yasmina |
| Notifications | 7 | 6 for Yasmina, 1 portfolio-level |
| Audit events | 10 | 7 linked to Yasmina records |
| AI history entries | 2 | both for Yasmina |
| Settings | 1 object | language-independent preference set |

## 7.2 Relationships

`organizationId` scopes clients, mandates, projects, documents, stakeholders, workflow templates, users, teams and audit events. `projectId` links milestones, tasks, documents, actions, issues, risks, decisions, financial records, workflow runs, automation runs, notifications and AI history. `ownerId`/`leadId`/`actorId`/`assigneeId`/`contactId` point to users or stakeholders; `linkedUserId` and `deliverableIds` connect stakeholders to people and documents; `reportsTo` links stakeholders (e.g. bank → client contact); `linkedType`/`linkedId` connect actions to documents. Selectors enforce tenant scoping in the UI (`AppState.tsx:682-750`); there is no server-side enforcement.

## 7.3 Seeded vs created through interaction

- **Seed-only, never created in the UI:** organizations, users, teams, clients, mandates, milestones, issues, risks, workflow templates, automations and the settings object.
- **Created by user actions** (all get generated IDs): tasks (`task-create`), actions (`action-create`), AI draft actions (`ai-accepted`), documents + a v1 version (`document-add`), workflow runs (`workflow-start`), automation runs (`automation-run`) and notifications. AI accept/dismiss also create `aiHistory` entries. Every mutation writes an audit event.
- **Stored where:** all of the above in one browser `localStorage` key, `synapse-os-demo-v1`, as `{state, role}` (`AppState.tsx:653-660`). On load, seed entities are merged back by ID for clients, mandates, projects, stakeholders and actions (`mergeSeedEntities`, `AppState.tsx:575-605`) so later seed revisions are not hidden by an older saved session. A previous demo session in this browser had created one extra action, one extra approval, one extra AI entry, one extra automation run and seven extra audit events — those values are still present and are intentionally preserved, not reset. UI-only state (toasts, open modals, command palette query, admin feature flags, generated report previews) is in memory and disappears on reload.

---

# 8. What is missing, partial, visual-only or inconsistent

## 8.1 CEO / blueprint requirements not represented

Source: `00-governance/source-blueprint-en.extracted.txt` module map (lines 178-216), role model (283-312), MVP (611-621) and open decisions (665-691), plus `01-business-analysis/PRODUCT_REQUIREMENTS.md`.

- **No integrations module** (module 13): no email, calendar, cloud storage, document source, messaging or approved API.
- **No real identity or tenancy**: no login, invitations, MFA, RLS, server-side project permissions or expiring external access. Tenant/project switching is presentation only.
- **No real file management**: documents are metadata records; no binary upload, version file storage, retention rules, controlled sharing or search inside files.
- **No real AI**: no gateway, model, retrieval, citations to source documents, evaluation, timeout/outage handling or run logs (`AIRun` is typed but never created).
- **No workflow engine / n8n**: triggers are descriptive text; no scheduling, escalation delivery, recurrence or fallback queue implementation.
- **No configurable templates**: the three workflow templates and eight lifecycle stages are fixed seed records; users cannot create or edit them.
- **No project creation/archive UI**, no team assignment UI, no user provisioning UI.
- **No financial engine**: no budgets with approval rules, variance thresholds users can configure, payment milestones, accounting or reporting beyond the four static preview types.
- **No client portal**, no external stakeholder login, no responsive native app, no billing/plans/metering, no backup/restore, no monitoring, no automated tests.
- **Discovery inputs still missing**: the real Yasmina brochure and the CEO operational checklist image are absent; real register schemas, document naming conventions, approval authority matrix and financial scope are unvalidated.

## 8.2 Partially implemented modules

| Module | Present | Missing |
|---|---|---|
| Documents | Metadata, versions (seed only), statuses, AI label, metadata-only “upload” | Actual files, real version upload, real access control, retention, full-text search |
| Approvals | Queue, comments, status changes, audit | Approval authority rules, delegation, evidence attachments, notifications to approvers, BPE formal validation |
| Financials | Illustrative totals, category chart, status lines, report preview | Budget lifecycle, variance rules, payment approvals, currency configuration, role-enforced access |
| Organization | Profile, teams, people, role matrix, preferences | Real invitations (toast only), team/project assignment editing, tenant provisioning |
| Administration | Stats, integration status, automation list, feature flags | Flags change nothing; no real operator tools, logs, health checks or support actions |
| Notifications | In-app bell, read states, links | Delivery channels; “View all” goes to Approvals, not a notification centre |
| Workflows | Templates, runs, checklist toggles | Configurability, verification step, escalation, completion evidence, recurring schedules |
| Reports | Four previews, JSON export, print, audit table | Saved/report history, official records, server export, scheduled distribution |

## 8.3 Buttons/screens that are visual-only or misleading

- **Invite member** — toast only; no user created.
- **Administration feature flags** — component-local state only; toggling AI workspace off does not hide it.
- **Integration statuses** — all five “Not connected”, deliberately decorative.
- **“Business configuration”** (Automation) — toast only.
- **Document “Download”** — JSON of metadata, with a toast admitting the file is unavailable.
- **Document “Upload”** — metadata only; no file bytes.
- **Access levels** — displayed, not enforced.
- **AI free-text prompt** — typed text never reaches the analysis.
- **AI source chips** — not clickable.
- **Automation “preview” run** — fabricated object when no run exists.
- **Notification “View all”** — navigates to Approvals.
- **User-menu “Reset demo data”** — resets instantly with no confirmation (Settings has a confirm modal).
- **WorkflowBoard** — completed-run items look disabled but can still be clicked, reverting the run to in-progress.
- **Registers “New action”** — shown on Issues/Risks/Decisions tabs but always opens the Action dialog.
- **Lifecycle PhaseTrack, relationship chains, coordination map, risk matrix, communication log** — read-only renderings.
- **Role switcher** — preview only; no enforcement anywhere except the Financials tab.
- **Admin “Active users”** counts all 13 users across tenants, while the tenant table counts per org.

## 8.4 Simulated workflows

Document triage and classification, approval routing and human sign-off, daily routine checklists, BPE validation state, AI analysis and suggestions, automation runs, report generation, metadata uploads/downloads, tenant and role switching, and notification delivery are all **local demonstrations**. The UI generally labels them correctly (“Simulated”, “Illustrative”, “No model is connected”, “Not connected”). Treat any green “completed” state as demonstration state, not a real business execution.

## 8.5 Missing business rules

- Approval authority by role/domain (who may approve documents, decisions, finances, permits) is displayed as a matrix but never evaluated.
- Document naming convention, folder structure, taxonomy, validity checks and formal technical/legal validation rules are not implemented (the CEO checklist references them; exact rules are unknown).
- Financial scope, variance thresholds, disbursement approval and payment rules are unvalidated.
- External stakeholder access has no expiry or explicit-share enforcement.
- AI is not allowed to approve anything — correct in principle, but there is no policy engine, only copy and a human-review badge.
- Audit is in-memory/local, capped at 300 events and wiped by reset — not immutable or append-only in production.
- Verification is distinct from checklist completion in text only; no verifier role action exists.

## 8.6 Inconsistencies found in the demo (evidence-based)

1. Executive “Deliverables in review” KPI counts only the sliced top-6 documents (value 5), while its meta “7 drafts” counts all drafts (`Executive.tsx:66-74`).
2. Seed notification `n1` says “3 items are awaiting your approval” while the computed queue is 12 (`activity.ts:5-8`, `AppState.tsx:718-750`).
3. `checklist` audit entries always label the workflow “Daily operations routine”, even when the document-intake or milestone template ran (`AppState.tsx:340`).
4. `ai-dismissed` audit uses a fresh random target ID instead of the suggestion's ID (`AppState.tsx:475`).
5. `ai-accepted` stores only the English suggestion title in both locales (`AppState.tsx:419`).
6. `SimulatedProgress` with 5 steps shows 0/20/40/60/80% and never 100% (`Animated.tsx:168-199`).
7. Automation copy says “deterministic” but duration and record counts are random (`AppState.tsx:516,519`).
8. Running an automation clears `aut-approval`'s seeded `attention` status to `active` (`AppState.tsx:529`).
9. Approving a document from Approvals marks it `approved`; rejecting it sets `draft`, not `superseded`/`rejected` (`Approvals.tsx:70-76`).
10. The `notification-read` dispatch in Approvals uses id `notification-${refId}`, which matches no seeded or generated notification ID — it is a no-op (`Approvals.tsx:73-75`).
11. Sidebar user card still says “Organization owner” after switching roles (`Layout.tsx:337`).
12. Report JSON export includes **all** tenant pending approvals even when the report is project-scoped (`ReportStudio.tsx:408`).
13. `Client.contactId` is seeded with **stakeholder** IDs (e.g. `s-yasmina-client`), not user IDs (`engagement.ts:21`).
14. Document `linkedTo` labels use DEC-01/DEC-02, ISS-01/ISS-06 and T-06/T-08 numbering that does not literally match seeded IDs (`dec-y1`, `i-y1`, `t-y6`, `t-y8`).
15. Audit event `ae6` references AI id `ai-2026-12-08`, absent from `aiHistory` (`activity.ts:61-65,88-91`).
16. Four reducer events — `task-progress`, `action-assignee`, `document-access`, `audit` — are implemented but never dispatched; no UI exists for direct progress edits, action reassignment or document access changes (`AppState.tsx:43,48,50,61`).
17. i18n keys `empty.noProject` / `empty.noProjectDesc` are used but undefined, so two empty states render raw key text (`Organization.tsx:65`, `AIWorkspace.tsx:301`).
18. French seed text for `d-y10` contains a typo (“éléVations”).
19. `p-yasmina` has `demonstration:false` but `flagship:true`, so it is shown as “source-observed” even though all its operational data is illustrative.
20. Report Studio compact `moneyCompact` display rounds Yasmina financials slightly differently from the exact seed sums (217.1M / 117.9M vs 217.6M / 117.7M).

---

# 9. Source references

| Area | Files |
|---|---|
| Routes and shell | `src/App.tsx:23-63`, `src/components/Layout.tsx`, `src/components/Animated.tsx`, `src/components/ui.tsx` |
| State, selectors, persistence | `src/state/AppState.tsx` (events 36-62, reducer 75-568, persistence 570-605, 619-671, selectors 682-825) |
| Pages | `src/pages/*.tsx` (15 pages; Clients, Mandates and Reports export two components each) |
| Reusable features | `src/features/DocumentLibrary.tsx`, `StakeholderDirectory.tsx`, `WorkflowBoard.tsx`, `LifecycleBoard.tsx`, `Planning.tsx`, `Registers.tsx`, `RelationshipChain.tsx`, `ReportStudio.tsx` |
| Data model | `src/data/types.ts` (roles 106-114, entity types, `AppState` 448-476) |
| Seed data | `src/data/seed/index.ts`, `organizations.ts`, `engagement.ts`, `projects.ts`, `tasks.ts`, `documents.ts`, `stakeholders.ts`, `registers.ts`, `finance.ts`, `workflows.ts`, `automations.ts`, `lifecycle.ts`, `activity.ts` |
| Localization | `src/i18n/en.ts`, `fr.ts`, `index.tsx` |
| Evidence / governance | `00-governance/SOURCE_REGISTER.md`, `source-blueprint-en.extracted.txt` (module map 178-216, roles 283-312, open decisions 665-691), `01-business-analysis/PRODUCT_REQUIREMENTS.md` |
| Prior QA notes | `SYNAPSE_PHASE_1_AUDIT.md`, `SYNAPSE_PHASE_2_DEMO_READINESS.md`, `SYNAPSE_PHASE_3_ARCHITECTURE.md`, `SYNAPSE_CEO_DEMO_SCRIPT.md`, `SYNAPSE_FINAL_DEMO_CHECKLIST.md`, `SYNAPSE_DEMO_RUNBOOK.md` |

**Bottom line for the presentation:** the demo contains a coherent, polished, interactive *model* of a project-operations platform with rich illustrative Yasmina Garden data and honest simulated labels. What it does not contain is a production system: permissions, AI, automations, approvals, files and tenant isolation are represented, not enforced. Present it as a product vision and interaction prototype, not as operational software.

# AI & Automation Specification (Prototype Simulation)

**Version:** 1.0 · 09 Dec 2026

> **Simulation disclosure.** Nothing in this document describes a live integration supplied by
> this prototype. The prototype contains deterministic, scripted demonstrations. No model,
> n8n instance or external API is connected or called.

---

## 1. AI Workspace

### 1.1 Experience

- Project selector (Yasmina Garden default).
- Six task cards: **Summarise project**, **Review document**, **Extract information**,
  **Identify risks**, **Suggest next actions**, **Draft operational report**.
- A prompt composer for free-text (routed to the closest simulated intent).
- Output panel with: task label, project, timestamp, model label `simulation-v1`,
  **Simulated AI** badge, source citations, confidence/uncertainty note, and a mandatory
  human-review banner.
- Suggestions can be **accepted** (creates a draft action/risk requiring validation) or
  **dismissed**. Neither approves anything.

### 1.2 Output contract (simulated)

```ts
interface AIResult {
  id: string
  projectId: string
  task: AITask
  generatedAt: string
  model: 'simulation-v1'
  simulated: true
  summary: string
  findings: { label: string; detail: string; tone?: 'neutral'|'warning'|'risk' }[]
  suggestions: { id: string; title: string; rationale: string; kind: 'action'|'risk' }[]
  sources: { type: 'document'|'task'|'risk'|'decision'; id: string; label: string }[]
  disclaimer: string
}
```

### 1.3 Production controls (PROPOSED)

- Internal AI gateway; no provider SDK in business modules.
- Permissions enforced before retrieval; tenant/project scoping in the query layer.
- Documents treated as untrusted; prompt-injection defences; tool allowlists.
- Structured output validation before persistence.
- Citations mandatory; "insufficient evidence" is a valid output.
- Deterministic code for dates, status, math and access.
- Full run log: provider, model, agent version, sources, tool calls, output, reviewer action.
- Evaluation suite before enabling any task in production.
- AI never approves contracts, payments, compliance or formal project states.

---

## 2. Automation Overview

### 2.1 Principle

Clients configure **business rules**; Synapse operates **automation logic**. The UI never
shows node graphs, credentials or endpoints.

### 2.2 Catalogue (simulated)

| Automation | Business purpose | Trigger (business terms) | Human approval |
|---|---|---|---|
| Document Intake Triage | Classify incoming documents and route for review | Document added to a project | Yes — classification confirmation |
| Daily Operations Digest | Compile alerts, overdue actions and document checks | Weekday 07:00 | No (informational) |
| Deadline Escalation | Notify owners and escalate overdue actions | Action overdue by threshold | No (notification) |
| Approval Router | Route documents/decisions to the correct approver | Approval requested | Yes — approver decision |
| Financial Variance Watch | Flag variance beyond threshold | Monthly financial update | Yes — finance coordinator |
| Milestone Readiness Check | Verify required documents/actions before a milestone | 5 days before milestone | Yes — project manager |

### 2.3 Run record

```ts
interface AutomationRun {
  id, automationId, projectId, startedAt, durationMs,
  status: 'completed'|'failed'|'awaiting-approval'|'running',
  summary, recordsProcessed, records: {label, href?}[],
  warnings: string[], requiresApproval: boolean, simulated: true
}
```

### 2.4 Production architecture

```
Synapse OS backend
  └── Orchestrator API (auth, tenant context, action mapping, idempotency)
        └── n8n (workflow versions, credentials, retries)
              └── integrations / AI / storage
        ◄── signed callback with result + run_id
  └── persist result, audit event, notification, approval gate
```

- Each execution carries org/project/automation/run IDs and `initiated_by`.
- Inputs hashed; callbacks idempotent.
- Failures surface in business language with a manual fallback.
- Credentials live in a secret manager, never in the app or repository.
- Operator-only technical logs; clients see business results.

### 2.5 What is deliberately absent

No workflow builder, no node editor, no credential forms, no raw execution JSON, no claim
that an execution actually occurred.

# Synapse OS — Project Operations & Intelligence Platform

**Workspace:** `~/Agent-Workspaces/Synapse-SaaS-Prototype/`
**Document status:** Working baseline v1.0 — 09 December 2026
**Owner of business decisions:** Synapse Advisory leadership (CEO)
**Prepared by:** Lead Product Architect / Engineering / Design (AI-assisted)

---

## 1. What this workspace is

This is the dedicated workspace for the **Synapse OS interactive prototype** and its
supporting product, architecture, design, delivery and governance documentation.

It is **not** a production system. It is a high-fidelity, bilingual, interactive prototype
used to validate the product direction with the CEO and to provide a technical foundation
for a future production build.

## 2. Source of truth

| Document | Role |
|---|---|
| `00-governance/source-blueprint-en.extracted.txt` | Extracted text of the Master Blueprint v1.0 (EN) |
| `00-governance/source-blueprint-fr.extracted.txt` | Extracted text of the Document Maître v1.0 (FR) |
| `00-governance/SOURCE_REGISTER.md` | Source classification and evidence register |
| `00-governance/DECISION_LOG.md` | Decisions taken, with status |
| `01-business-analysis/PRODUCT_DISCOVERY_REPORT.md` | **Deliverable 1** — discovery, vision, scope, architecture, risks |
| `03-architecture/TECHNICAL_ARCHITECTURE.md` | Target architecture, data model, tenancy, permissions |
| `04-design/DESIGN_SYSTEM.md` | Visual identity, tokens, components, localization |
| `05-delivery/IMPLEMENTATION_PLAN.md` | Phases, priorities, milestones, acceptance criteria |
| `05-delivery/CEO_DEMO_SCRIPT.md` | 10–15 minute demonstration script |
| `06-quality-security/` | QA evidence and security limitations |

## 3. Classification convention

Every business-relevant statement is classified as one of:

- **CONFIRMED** — explicitly agreed in authoritative source material.
- **SOURCE OBSERVATION** — visible in supplied material, requires interpretation.
- **PROPOSED** — recommended product / process / technical design.
- **TO VALIDATE** — requires confirmation from Synapse leadership or process owners.
- **ILLUSTRATIVE** — fictional data used only to demonstrate the prototype.

The prototype UI surfaces the same distinction where it matters (financial figures,
project progress, automation executions, AI output).

## 4. Running the prototype

A local Node.js toolchain is vendored at `.toolchain/node` because the host machine has no
system Node.js. Nothing was installed system-wide.

```bash
cd app
PATH="$PWD/../.toolchain/node/bin:$PATH" npm install
PATH="$PWD/../.toolchain/node/bin:$PATH" npm run dev      # http://localhost:5173
PATH="$PWD/../.toolchain/node/bin:$PATH" npm run build    # type-check + production build
```

## 5. Important limitations

- Tenant switching, authentication, permissions and automation execution are **simulated in
  the browser**. Front-end state is not a security boundary.
- All KPIs, budgets, progress values and execution results are **illustrative** unless
  explicitly traced to a source.
- The Yasmina Garden brochure and the CEO checklist image referenced by the Master Blueprint
  were **not present** in the accessible environment. Their content is known only through the
  Blueprint's own observations and is marked accordingly.
- No n8n instance, AI provider, external API or Synapse account is connected.

See `06-quality-security/SECURITY_AND_LIMITATIONS.md` for the full register.

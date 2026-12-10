# Source Register — Synapse OS

Last updated: 2026-12-09
Maintained by: Product/Architecture (AI-assisted)

This register records what evidence exists, what it supports, and what cannot be claimed.
It is the reference for source discipline across product, design and code.

---

## S1 — Synapse SaaS Master Project Blueprint v1.0 (EN)

- **File:** `00-governance/Synapse_SaaS_Master_Project_Blueprint_v1.0.pdf`
- **Extracted text:** `00-governance/source-blueprint-en.extracted.txt`
- **Date:** 09 December 2026
- **Type:** Internal master blueprint / portable project reference.
- **Status:** CONFIRMED for high-level direction; PROPOSED for detailed design.
- **Supports:**
  - Complete product vision (not a checklist-only product).
  - Multi-project operation inside one organization.
  - Multi-tenant SaaS direction (internal-first, external later).
  - Module map (14 modules), lifecycle, roles, AI controls, reference architecture,
    data model, security baseline, roadmap, definition of done, risks and open decisions.
  - Business context: Yasmina Garden brochure observations; CEO operational checklist
    observations.
- **Limitations (stated in the source itself):**
  - Not a signed contract or complete BRD.
  - Exact workflows, approval authority, financial rules, integrations, legal obligations
    and final technology choices require validation.
  - The Synapse website could not be independently retrieved during its preparation.

## S2 — Document Maître du Projet SaaS v1.0 (FR)

- **File:** `00-governance/Synapse_SaaS_Blueprint_Maitre_V1.0_FR.pdf`
- **Extracted text:** `00-governance/source-blueprint-fr.extracted.txt`
- **Date:** 09 December 2026
- **Type:** French edition of S1.
- **Status:** CONFIRMED equivalent to S1.
- **Supports:** French terminology for product concepts (organisation/tenant, espace projet,
  registres, coordination financière, validation humaine, etc.). Useful as the basis for
  the French localization glossary.
- **Limitations:** Same as S1. Page numbering differs; content is materially equivalent.

## S3 — Yasmina Garden brochure ("PLAQUETTE MODIFIE 3_261208_232352.pdf")

- **Expected filename in S1:** `PLAQUETTE MODIFIE 3_261208_232352.pdf`
- **Present in accessible environment:** **NO — MISSING.**
- **Searched:** workspace, home directory, Downloads, Documents, Projects.
- **What we know (SOURCE OBSERVATION via S1 only):**
  - Hotel and luxury-villa development in El Ouidane, Marrakech.
  - 44 villas, a hotel, a commercial centre and leisure facilities.
  - Contains site plan, plot schedule, villa plans, architectural elevations, location
    information and an investment/price presentation.
  - Final page identifies Synapse as "Direction Pilotage et Opération" and mentions
    "Coordination - Financement".
- **What we must NOT claim:**
  - Exact villa typologies, plot counts, surfaces, prices, delivery dates, contract terms,
    confirmed budget or completion percentage.
- **Gap:** Obtain the brochure to confirm component naming, counts, surfaces and Synapse's
  exact scope statement before any external use.

## S4 — CEO operational checklist image ("Checklist Opérationnelle — Workflow Complet")

- **Present in accessible environment:** **NO — MISSING.**
- **What we know (SOURCE OBSERVATION via S1 only):**
  - Titled "Checklist Opérationnelle — Workflow Complet".
  - Describes a daily routine for a "Administrateur Projet & Agent IA".
  - Project overview with project code, control date, progress, daily/weekly reset,
    controlled report export.
  - Morning review block 06:00–08:00: priority alerts, project registers, incoming
    documents, validity checks, human validation state (BPE visible), action closure.
  - Afternoon block 14:00–14:20: naming/classification checks, archive/version checks,
    reminders, ad hoc tasks.
- **What we must NOT claim:**
  - Exact register schemas, legal/technical validation rules, approval authority, or that
    browser autosave is acceptable persistence.
- **Gap:** Obtain the image and a redacted real register sample.

## S5 — Synapse website `https://synapse-advisory.ma/`

- **Status:** Referenced by S1, not retrieved/verified during S1 preparation.
- **Use in prototype:** None. No service claims are sourced from it.
- **Gap:** Manual verification before using any service catalogue claim externally.

## S6 — This workspace's own product/design decisions

- **Status:** PROPOSED unless recorded as accepted in `DECISION_LOG.md`.
- **Use:** Defines prototype scope and implementation. Not evidence of Synapse operations.

---

## Claims we deliberately do NOT make

| Tempting claim | Why not |
|---|---|
| "Yasmina Garden is 63% complete" | No source; would be invented operational fact. Prototype shows ILLUSTRATIVE %. |
| "Project budget is X MAD" | No confirmed budget. Prototype shows ILLUSTRATIVE values, labelled. |
| "Synapse uses n8n today for these workflows" | Not confirmed; automation overview is explicitly simulated. |
| "The platform enforces tenant isolation" | Prototype is front-end only; production isolation is a backend requirement. |
| "AI analysed the document" | No model connected; output is a scripted simulation. |
| "Approved by the client" | No real approval exists; approvals are demo records. |

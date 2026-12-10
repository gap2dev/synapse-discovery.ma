# Synapse V2 — Demo Guide

**Date:** 10 December 2026
**Audience:** owner and reviewers. All demo data is fictional/illustrative. No external service is connected.

---

## 1. How to run

From the app directory:

```bash
export PATH="/home/winper/Agent-Workspaces/Synapse-SaaS-Prototype/.toolchain/node/bin:$PATH"
npm run dev
```

Open `http://127.0.0.1:5173/`. The default language is French; switch with the EN/FR control in the header.

Production build (verification only): `npm run build`.

## 2. Routes

| Route | Page |
|---|---|
| `/executive` | Executive overview (V1) + new "Operational coordination chain" card with live counts for field reports, incomplete work, open payment requests, reminders, escalations and participants |
| `/portfolio` | Project portfolio (V1) + new "Assigned to me" scope filter + per-project field report counts |
| `/clients`, `/mandates`, `/projects/:id`, `/documents`, `/stakeholders`, `/workflows`, `/approvals`, `/automation`, `/reports`, `/organization`, `/administration`, `/settings` | V1 pages, preserved |
| `/field` | Field Agent Workspace (new) |
| `/participants` | Participant Workspaces (new) |
| `/finance` | Financial & Administrative Coordination (new) |

Sidebar also lists the three new pages: "Espace agent terrain", "Espaces participants", "Coordination financière".

## 3. Demo walkthrough (FR)

1. **Executive** — the "Chaîne de coordination opérationnelle" card shows the chain (Rapport terrain → Analyse IA → Revue humaine → Tâche ou problème → Attribution → Notification → Avancement → Preuve → Vérification → Clôture) and live counts (2 rapports terrain, 3 travaux inachevés, 3 demandes de paiement en cours, 1 rappel planifié, 1 escalade ouverte, 13 espaces participants). Click a tile to jump to /field, /finance or /participants.
2. **Field** — "Mes visites de chantier" lists the 3 seeded site visits; open the daily report form for a visit, add observations (type, work status, responsible, due date), then submit. The 2 seeded reports appear in "Rapports terrain récents"; "Vérification requise" lists work reported incomplete.
3. **Participants** — pick a participant (e.g. "AB Amine Bouchaib" — field agent) to preview that participant's tasks, actions, field reports, payments and documents, filtered to the participant's project memberships.
4. **Finance** — "Demandes de paiement" (4): review `pr-1` (in review), return `pr-2` for missing documentation (Demander les pièces manquantes), approve `pr-3` for record only (note: "Aucun paiement n'est exécuté"). "Factures" (3), "Rappels" (2, one sent, one scheduled), "Historique d'escalade" (2).
5. **AI** — the task list includes the 6 new tasks (Interpréter un rapport terrain, Classer un problème, Détecter les doublons, Recommander un responsable, Synthèse exécutive, Rédiger un rapport opérationnel). Run one; AI output stays simulated and is always a draft.
6. **Approvals** — the queue includes payment-request items and verification items, with kind filters (Tous / Documents / Décisions / Demandes de paiement / Vérifications). For a verification you can record pass/fail with a comment.
7. **Rapports & audit** — the report catalogue now has "Espace agent terrain" (field operations report: reports, observations, evidence, verifications, reminders) and "Coordination financière" (payment coordination report: requests, invoices, total amount, missing docs, escalations).
8. **Organization → Départements** — new tab: participant registry (switch preview) + department cards (Opérations terrain, Technique & conception, Coordination financière, Client & gouvernance).
9. **Settings → Notifications** — 3 original toggles plus 5 V2 toggles (field reports, verifications, payments, reminders, escalations). Turning one off suppresses the corresponding V2 notification type.
10. **Automation** — 6 V1 automations plus 3 V2 ones: "Tri du rapport terrain", "Rappel de vérification", "Contrôle des pièces de paiement".
11. **Project** — the action row has cross-link buttons to the Field, Participants and Finance workspaces (field/finance preselect the project via `?project=`).

## 4. Invariants shown in the demo

- Every new record is labelled illustrative (badges, notes, disclaimers).
- All integrations remain `connected: false` (Administration page).
- Switching participants/roles is a preview ("Aperçu illustratif — le changement de participant n'authentifie pas et n'applique pas de permissions.").
- AI never approves; accept = draft.
- No payment is executed; amounts are illustrative MAD values.

## 5. Reset

Use "Paramètres" → reset (or clear site data) to restore the seed demo state.

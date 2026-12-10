# Synapse V2 — Test Report

**Date:** 10 December 2026
**Scope:** verification of the V2 implementation (additive evolution of the Synapse OS prototype).
**Test environment:** vendored Node at `/home/winper/Agent-Workspaces/Synapse-SaaS-Prototype/.toolchain/node/bin` (no system installs); dev server `http://127.0.0.1:5173/`; production build via `npm run build`.

---

## 1. Automated checks

| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` (tsc -b) | **Pass** — no errors |
| Production build | `npm run build` (tsc -b && vite build) | **Pass** — 2406 modules, built in ~11s (pre-existing chunk-size warning only) |
| Route sweep | manual browser navigation of 18 routes | **Pass** — all routes render; no Vite error overlay, no crash, no console errors |
| i18n key audit | scripted scan of static `t('...')` keys in the modified pages | **Pass** — all resolve in `en` and `fr`; only pre-existing V1 fallback keys remain (`empty.noProject`, `empty.noProjectDesc` in pre-existing V1 code, left unchanged) |

## 2. Route sweep (18 routes)

`/executive`, `/portfolio`, `/clients`, `/mandates`, `/projects/p-yasmina`, `/documents`, `/stakeholders`, `/workflows`, `/approvals`, `/field`, `/participants`, `/finance`, `/ai`, `/automation`, `/reports`, `/organization`, `/administration`, `/settings`.

All 18 render with the shell (sidebar/nav links for the three new pages included) and produced no console errors.

## 3. Feature-level checks (browser, on the restored seed state)

| # | Check | Result |
|---|---|---|
| 1 | Executive page shows the new "Operational coordination chain" card with live counts: 2 recent field reports, 3 incomplete work items (observations with `workStatus === 'incomplete'`), 3 open payment requests, 1 scheduled reminder, 1 open escalation, 13 participants; tiles navigate to /field, /finance, /participants | Pass (labels rendered in FR: "RAPPORTS TERRAIN RÉCENTS 2", "VÉRIFICATION REQUISE 3", "DEMANDES DE PAIEMENT 3", "RAPPELS 1", "HISTORIQUE D’ESCALADE 1", "ESPACES PARTICIPANTS 13") |
| 2 | Organization page has a new "Départements" tab; it lists the participant registry (switch preview) and the 4 departments (Opérations terrain, Technique & conception, Coordination financière, Client & gouvernance) with member counts | Pass |
| 3 | Settings → Notifications shows the 3 original toggles plus 5 new ones: "Notifications de rapports terrain", "Notifications de vérifications", "Notifications de demandes de paiement", "Notifications de rappels", "Notifications d’escalade" | Pass |
| 4 | Finance page sections: "Demandes de paiement" (4), "Factures" (3), "Rappels" (2), "Historique d’escalade" (2), with per-item actions (Examiner la demande, Envoyer un rappel, Escalader, Nouvelle demande de paiement) | Pass |
| 5 | ReportStudio catalogue includes the two new report types: "Espace agent terrain" and "Coordination financière" | Pass |
| 6 | AI workspace task list includes the 6 new tasks: "Interpréter un rapport terrain", "Classer un problème", "Détecter les doublons", "Recommander un responsable", "Synthèse exécutive", plus existing tasks | Pass |
| 7 | Approvals queue contains payment-request items and a "Demandes de paiement" kind filter | Pass (UI rendered) |
| 8 | Portfolio has the new scope filter option "Mes projets" (assigned-to-me scope via participant project memberships) and per-project field report counts on project cards | Pass (option present; count logic typechecked) |
| 9 | Project page action row has cross-link buttons to /field (with `?project=`), /participants and /finance (with `?project=`) | Pass (buttons rendered: "Espace agent terrain", "Espaces participants", "Coordination financière") |
| 10 | Type/union wiring: new statuses render through their i18n dictionaries (fieldReportStatus, paymentStatus, observationType, workStatus, participantType) | Pass (keys audited) |

## 4. Interaction tests performed (on the pre-restore demo state)

Note: browser interaction tests mutated `localStorage['synapse-os-demo-v1']`. The saved baseline was restored afterwards; all checks above were re-run on the restored seed state.

| # | Interaction | Result |
|---|---|---|
| A | /finance → "Examiner la demande" on a payment request → modal → "Approuver pour enregistrement" | Pass: the payment request moved to `approved`, a review note was recorded, a `payment` notification and an audit entry were added, and no console errors occurred |
| B | /field → "Soumettre un rapport quotidien" | Pass (partial): the modal opened with title, summary, observation list (type/work-status/responsible/due-date controls) and add/clear controls; filling title/summary and adding an observation worked. The submit path was code-verified: submission requires a title and at least one observation with a title, then dispatches `field-report-create` |
| C | /field → "Vérifier les travaux" on an incomplete observation | Modal code path exists (`verification-record` with pass/fail + note); not re-run end-to-end in the final pass |
| D | /finance → "Envoyer un rappel" / "Escalader" buttons | Rendered on seeded requests (2 reminders, 2 escalations in seed) |
| E | Organization participant switch buttons | Rendered; clicking dispatches the `participant` event (preview only) |
| F | Missing-documentation block for payment requests | Code-enforced: reducer rejects `approved` while `missingDocs` is non-empty; Finance review modal hides the "Approve for record" button when docs are missing; Approvals decision handler refuses approval for such requests (browser check: the modal for the missing-info request pr-2 shows the missing docs "Facture signée scannée" / "Formulaire de coordonnées bancaires" and no "Approuver pour enregistrement" button) |

## 5. Not re-verified in the final pass (honest limitations)

- Full browser submission of a new field report (modal was opened; submit click could not be re-attempted reliably in the automated browser).
- Runtime effect of the new Settings notification preference toggles (gating code implemented and typechecked; not re-tested end-to-end).
- The new field-operations and payment-coordination report renderers (catalogue entries present; generation/preview interaction not re-run).
- Clients/Mandates cross-links (not implemented, see implementation report).

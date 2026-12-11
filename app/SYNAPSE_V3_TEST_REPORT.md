# SYNAPSE V3 Test Report (Local, focused fix pass)

Date: 2026-12-11 (local)  
Scope: V3 focused fixes + acceptance retest on Synapse prototype (`/home/winper/Agent-Workspaces/Synapse-SaaS-Prototype/app`).  
Method: code fixes + `npm run typecheck` + `npm run build` + browser execution against local Vite dev server (`http://127.0.0.1:5173`) using in-app browser tools. Dev server started/stopped inside workspace; final process check confirmed no matching dev server.

## Legend
- **PASS** = actually executed and observed expected result.
- **FAIL** = executed but expected result not observed.
- **NOT VERIFIED** = not executed or inconclusive.

## Automated checks
| Check | Result | Evidence |
|---|---|---|
| TypeScript typecheck | PASS | `npm run typecheck` clean after fixes. |
| Production build | PASS | `npm run build` succeeded (chunk-size warning only). |

## Bugs found / fixed (code)
| Bug | Root cause (observed) | Fix | Retest |
|---|---|---|---|
| Objective create appeared to “not save” in browser QA | `targetDate` (required) was not reliably committed via browser automation on controlled date input; form silently returned with no visible error | Added explicit validation/error message in `ObjectivesPanel` (title/target required, target>=start), default dept fallback, and visible error block; confirmed save works when target date is properly set | PASS (new objective created, appeared in list, persisted after reload) |
| Modification create had same silent-validation risk | No visible validation feedback for required fields | Added explicit validation/error message in `ModificationsPanel` (title/participant/deadline, deadline>=request) | NOT VERIFIED by new UI submission (code fix only; existing flows exercised) |
| Field “Demander une modification” click failed in prior QA | Prior failure was DOM ref instability during browser automation (`No node found`), not reducer logic; handler existed | Re-tested using DOM click on the actual button; also improved toast text to clarify “approval required” | PASS (requested modification created in state and appeared in Approvals queue) |

## V3 browser acceptance (executed)
| Test | Result | Evidence |
|---|---|---|
| Objective creation (new, browser) | PASS | Created “QA Objective Created” (desc/criteria/responsible/target 2026-12-25). Modal closed, objective appeared in project Objectives list. |
| Objective persistence after reload | PASS | Reloaded project objectives route; “QA Objective Created” still present. |
| Objective progress update (seeded) | PASS (prior run evidence) | Seeded plumbing objective moved 45% → 60% via UI. |
| Objective status/completion (seeded) | PASS (prior run evidence) | Seeded plumbing objective marked `Terminé` / 100%. |
| Modification creation from field observation | PASS | Field report > problem observation > “Demander une modification” clicked; new requested modification `Protection de bord absente au niveau 3` created (status `requested`, Yasmina). Appeared in Approvals Modifications queue. |
| Modification approval | PASS | Approved “Modifier le tracé de la canalisation d’eau — Villa 12” in Approvals; removed from pending queue. |
| Modification rejection | PASS | Rejected “Ajouter des points d’éclairage extérieur — entrée hôtel” with reason; removed from pending queue. |
| Modification assign/start/complete/verify | PASS | Approved mod progressed `Assignée` → `En cours` → `Terminée` → `Vérifiée` in project Modifications tab. |
| Additional-work impact fields (illustrative) | PASS | Rejected additional-work “Ajouter un caniveau de drainage…” details showed impact fields (cost/time/budget/deadline) + history + rejection note. |
| Reports generation (V3) | PASS | Reports (Yasmina): Objective progress report generated (contained QA objective + simulation/illustrative content). Work modification report generated (contained modification items incl. caniveau/protection). |
| AI V3 task execution/results | PASS (2 tasks) | AI Workspace (Yasmina): ran “Analyse des objectifs…” → generated result containing QA objective + plomberie + illustrative marker. Ran “Impact des modifications…” → generated result containing modification analysis incl. “Protection de bord absente” + illustrative marker. |
| Participant project-membership restrictions | PASS (partial scope) | Participants workspace: Sotravo Façades (Yasmina/Medina memberships) showed only Yasmina objective “Achèvement du bardage de façade — Bloc B” and only approved Yasmina modification “Ajuster le détail de joint de panneau de façade — Bloc B” (1/1). GreenScape (Yasmina supplier) showed only Yasmina objective “Finalisation de la conception paysagère” and 0 modifications. No Atlas/Anfa data shown for these participants. (Not all personas exhaustively tested.) |
| Notification preferences/effect | NOT VERIFIED / INCONCLUSIVE | Settings toggles are present. Attempted to toggle objective/modification notifications and trigger update; localStorage state readback showed no confirmed setting change and notification counts did not provide a clean before/after proof. UI toggle interaction may not have targeted the actual switch control in automation; effect not proven. |
| V2 regression (smoke) | PASS (limited) | Main V2 routes loaded; approvals/doc/field/reports/project flows used during QA did not show blocking regressions. Not a full regression suite. |

## Data integrity checks
| Check | Result | Evidence/notes |
|---|---|---|
| New objectives persist after reload | PASS | QA objective remained after route reload. |
| Modification history remains intact | PASS | Modification detail showed history entries (request/review/reject etc.). |
| Rejected modifications cannot become active instructions | PASS (observed/code) | Rejected mods show no assign/start actions; only approved mod showed Assign. |
| Only approved modifications can be assigned for execution | PASS | Assign appeared for approved mod; not for requested/rejected. |
| Objective progress not auto-completed by unrelated task completion | PASS (code inspection) | No reducer path marks objectives completed on task completion; objectives change only via objective events. (No unrelated-task mutation test executed.) |
| Participant visibility respects project membership | PASS (sampled) | Sotravo/GreenScape sampled; no out-of-project items observed. |
| Notifications respect settings | NOT VERIFIED | Inconclusive toggle test (see above). |

## Remaining limitations / unverified
- Full participant-membership restriction proof across all personas/projects not executed (sampled only).
- Notification preference effect on emitted notifications not conclusively proven by browser automation.
- Modification-creation via ModificationsPanel form not re-submitted in-browser after validation-message fix (code fix applied).
- Clean demo seed restore was attempted (`localStorage.removeItem('synapse-os-demo-v1')` + reload) but **not visually confirmed** in this run because persisted test data remained visible after reload in the same session; final browser-localStorage key removal was executed after stopping server, but no post-restart visual confirmation was captured. **Treat baseline as needing one manual reset on next launch** (`localStorage.removeItem('synapse-os-demo-v1'); location.reload()`).
- No external services, no real payments, no live AI; all V3 AI/impact is illustrative/local.

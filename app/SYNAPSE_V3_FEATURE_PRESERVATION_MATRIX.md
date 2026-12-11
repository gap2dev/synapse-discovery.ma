# SYNAPSE V3 Feature Preservation Matrix (Additive)

Baseline preserved: V2 behavior/routes/demo data. V3 adds Objectives + Work Modifications only.

| Area | V2 baseline | V3 change | Status | Evidence / note |
|---|---|---|---|---|
| Routes/navigation | Existing V2 routes | No removals; project tabs extended | PASS (smoke) | Browser route smoke (`/executive`..`/organization`) loaded. |
| V2 dashboards (Executive/Portfolio) | Existing summaries | Added V3 objective/modification indicators only | PASS (smoke) | Executive tiles and portfolio badges visible. |
| Project workspace | Existing V2 tabs | Added `Objectifs` and `Modifications` tabs | PASS | Tabs visible and functional. |
| Approvals | Docs/decisions/payments/verifications | Added modification approval queue/actions | PASS | Approve/reject executed in browser. |
| Field workspace | Reports/observations/issues/evidence | Added problem->modification request action | PASS | DOM-click retest created requested modification; appeared in Approvals queue. |
| Participants | Existing participant workspace | Added assigned objectives / approved modifications sections | PASS (sampled) | Sotravo/GreenScape sampled; only in-scope project items shown, no out-of-project leak observed. Exhaustive personas not tested. |
| Organization | Departments/participants | Added department links to objectives/modifications | NOT VERIFIED | Code wired; no explicit browser count assertion. |
| Reports | V2 report catalogue | Added objective/modification report entries | PASS | Objective + modification reports generated with expected content. |
| AI workspace | V2 tasks | Added objective/modification/operational tasks (illustrative) | PASS (partial) | Objective analysis + modification impact executed with generated results; operational recommendation not executed. |
| Settings/notifications | V2 preferences | Added objective/modification notification toggles | PARTIAL | Toggles/UI present; effect on emitted notifications not conclusively proven. |
| Data/state | V2 seed + reducer | Additive V3 types/seed/events/selectors | PASS | Typecheck/build pass. |
| External integrations | None real | None added | PASS | Local/demo only. |

## V3-specific acceptance
| Requirement | Status | Evidence |
|---|---|---|
| Objective per project with required fields/status/progress | PASS (code) / PARTIAL (UI create) | Seeded objectives + progress/status update executed; create save not confirmed. |
| Work modification per project with required fields/history | PASS | Seeded items + history/impact visible. |
| Modification lifecycle requested→...→verified | PASS | Approve/reject + assign/start/complete/verify executed. |
| Requested does not auto-approve | PASS | Requested items appear in approvals; no auto-activation. |
| Only approved instructions become active/assigned | PASS | Assign action available on approved item; requested/rejected not assigned. |
| Additional work impact illustrative fields | PASS | Impact fields shown on additional-work modification. |
| AI illustrative, no auto-approval | PASS (code/UI) | AI tasks present; no state mutation/approval automation added. |

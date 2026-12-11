# SYNAPSE V3 Demo Guide (Local)

## Start (local only)
```bash
cd /home/winper/Agent-Workspaces/Synapse-SaaS-Prototype/app
export PATH="/home/winper/Agent-Workspaces/Synapse-SaaS-Prototype/.toolchain/node/bin:$PATH"
npm run dev -- --host 127.0.0.1 --port 5173
```
Open `http://127.0.0.1:5173/`.

## Reset clean demo seed
In browser devtools console:
```js
localStorage.removeItem('synapse-os-demo-v1'); location.reload();
```
This restores deterministic V1/V2/V3 demo data.

## V3 demo flow (illustrative)
1. **Executive (`/executive`)**: see V3 tiles for objectives completion/overdue and pending work modifications.
2. **Portfolio (`/portfolio`)**: see per-project objective/modification badges on project cards.
3. **Project Yasmina (`/projects/p-yasmina`)**:
   - **Objectifs** tab: review 3 seeded objectives; update progress/status (manual; no auto-complete from tasks).
   - **Modifications** tab: review 4 seeded modifications (requested/under-review/approved/rejected; instruction-change + additional-work with illustrative impact fields and history).
4. **Approvals (`/approvals`)**: filter `Modifications des travaux`; approve/reject a requested modification (human decision required). Rejected keeps reason/history.
5. **Project Modifications (after approval)**: assign approved modification (creates linked follow-up task, illustrative), then start/complete/verify.
6. **Field workspace (`/field`)**: open a report problem observation; use "Demander une modification" to create a requested modification (requires approval before becoming active instruction).
7. **Participants (`/participants`)**: view assigned objectives and approved/active modifications (scoped to participant/project memberships).
8. **Reports (`/reports`)**: generate/view V3 Objective progress / Work modification report entries (illustrative).
9. **AI Workspace (`/ai`)**: run V3 tasks (objective analysis, modification impact, operational recommendations) — illustrative, no auto-approval/status mutation.
10. **Settings (`/settings`)**: toggle objective/modification notification preferences (illustrative local behavior).

## Safety notes
- All V3 data/impacts/AI outputs are illustrative and local only.
- Requested modifications are **not** active instructions until approved.
- No external integrations, no payments, no deploy/publish.

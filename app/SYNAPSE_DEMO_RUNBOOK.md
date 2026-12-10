# Synapse OS — CEO Demo Runbook (quick reference)

Status verified: 09 December 2026. This is a local, interactive prototype. No public deployment, no backend, no external integrations.

## Start

Open a terminal in the app folder and run:

```bash
cd /home/winper/Agent-Workspaces/Synapse-SaaS-Prototype/app
export PATH="/home/winper/Agent-Workspaces/Synapse-SaaS-Prototype/.toolchain/node/bin:$PATH"
npm run dev
```

Wait for `VITE v6 ready` and the line `Local: http://127.0.0.1:5173/`.

## Open in browser

**http://127.0.0.1:5173/** — the root URL redirects automatically to `/executive`.
`http://localhost:5173/` also works. Use the same browser/profile as the prepared demo state.

## Stop

Press `Ctrl+C` in the terminal running `npm run dev`. (If started with `nohup`, stop the
`npm run dev` / `vite` process instead.)

## Restart without losing demo state

The demonstration state is stored in the browser under `localStorage` key
`synapse-os-demo-v1`; restarting the dev server does not clear it. After restart, simply
reload the browser tab. Verified: identical project, role, language and interaction history
after a full stop/start cycle.

If a future prototype revision adds new seed records, the app merges them into the saved
state automatically (see `src/state/AppState.tsx`, `mergeSeedEntities`).

To deliberately restore the original seed baseline, use **Settings → Demo data → Reset demo**.
This clears all in-browser demonstration interactions; do not use it before the CEO demo if the
prepared interaction history is part of the story.

## Modules verified in the browser

Executive overview, Project portfolio, Client directory, Mandates, Project detail (Yasmina
Garden, all ten tabs), Documents, Stakeholders, Workflows, Approvals, AI workspace,
Automation, Reports & audit, Organization, Administration, Settings. EN/FR toggle verified
in both directions. No console errors, no failed requests, no Vite/React error overlays.

## Demo cautions

- All figures are illustrative. Data is simulated in the browser; role switching is not real authentication.
- The UI labels this clearly ("Simulated", "Données illustratives"). Keep that framing in the presentation.
- Do not expose this dev server publicly or connect it to real Synapse data.

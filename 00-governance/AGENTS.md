# Workspace Operating Rules — Synapse OS

Inherits the parent rules in `~/Agent-Workspaces/AGENTS.md`, with the project-specific
additions below. Where a rule conflicts, the stricter/safer rule applies.

## Scope
This workspace is authorised **only** for the Synapse OS prototype and its documentation.

## Allowed autonomously
- Read/inspect all files in this workspace.
- Create and modify project files, documentation and source code here.
- Run local dev/build/test commands and install project-local dependencies.
- Use a project-local Node toolchain under `.toolchain/`.

## Requires explicit approval
- Any system-wide install or system configuration change.
- Publishing, deploying, or exposing the prototype on a public network.
- Connecting to real Synapse accounts, n8n instances, AI providers or external APIs.
- Using real (non-illustrative) Synapse financial, contractual or personal data.
- Contacting any third party.

## Non-negotiable source discipline
1. Do not invent Synapse operational facts, budgets, approvals or progress.
2. Mark illustrative data in the UI.
3. Keep CONFIRMED / SOURCE OBSERVATION / PROPOSED / TO VALIDATE / ILLUSTRATIVE distinct.
4. Never present simulated AI or automation output as a real execution.
5. Never place secrets, credentials or API keys in frontend code or this repository.

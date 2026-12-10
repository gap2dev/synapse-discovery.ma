# Synapse Phase 3: Production Architecture Design

## 1. Executive Summary & Vision
Synapse is evolving from an interactive frontend prototype into a robust, secure, multi-tenant SaaS platform supporting:
1. **Internal Operations:** Synapse employees managing multi-project portfolios.
2. **Client Portals:** External clients and stakeholders viewing real-time project status, documents, and approvals.
3. **Multi-Tenant Commercial SaaS:** Independent organizations operating securely within their own isolated data boundaries.

## 2. Target Architecture Overview
- **Frontend:** React 18 + Vite + Tailwind CSS (housed in the current SPA repository, updated with Supabase client bindings).
- **Backend & Database:** Supabase (PostgreSQL with Row Level Security, Auth, Storage, and Edge Functions).
- **Authentication:** Supabase Auth with secure JWT sessions, multi-factor authentication (MFA), and role mapping.
- **Authorization & RLS:** Granular Row Level Security (RLS) policies enforcing organization tenancy (`organization_id`) and role-based permissions (`owner`, `project-director`, `manager`, `authority`).

## 3. Database Schema & Multi-Tenancy Design
- **Organizations (`organizations`):** Tenants in the SaaS system. All core tables contain `organization_id`.
- **Profiles (`users` / `profiles`):** Linked to Supabase Auth users (`auth.users`), mapped to organizations and roles (`org_role`).
- **Projects & Mandates (`projects`, `mandates`, `clients`):** Scoped by organization and project ID.
- **Documents & Versioning (`documents`, `document_versions`):** Integrated with Supabase Storage buckets for secure file binaries and version metadata.
- **Actions, Registers & Workflows (`actions`, `risks`, `decisions`, `tasks`, `workflow_runs`):** Fully relational schema with audit logging.
- **Audit Logs (`audit_events`):** Immutable event log tracking every state change, actor, and origin (`human`, `ai`, `automation`, `system`).

## 4. Security & Compliance Architecture
- **Row Level Security (RLS):** Enabled on all tables. Policies enforce that users can only read/write records belonging to their active `organization_id` and authorized role level.
- **Human Validation Guardrails:** AI and automation suggestions require explicit human approval actions recorded in audit tables.
- **Bilingual Support:** Database schema supports JSONB or localized columns for bilingual (French/English) metadata.

## 5. Migration Roadmap
- **Phase 3.1:** Supabase schema creation (SQL migrations) and RLS policies.
- **Phase 3.2:** Supabase Auth integration and replacing `localStorage` state with real-time Supabase queries & subscriptions.
- **Phase 3.3:** Supabase Storage integration for document file uploads.
- **Phase 3.4:** Edge Functions for AI suggestions and automated digest/escalation workflows.
- **Phase 3.5:** End-to-end testing, security audit, and deployment.

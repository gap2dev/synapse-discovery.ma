import type { AppState } from '../types'
import { organizations, teams, users } from './organizations'
import { clients, mandates } from './engagement'
import { milestones, projects } from './projects'
import { tasks } from './tasks'
import { documentVersions, documents } from './documents'
import { stakeholders } from './stakeholders'
import { actions, decisions, issues, risks } from './registers'
import { financials } from './finance'
import { workflowRuns, workflowTemplates } from './workflows'
import { automationRuns, automations } from './automations'
import { aiHistory, audit, notifications, settings } from './activity'
import {
  departments, participants, orgMemberships, projectMemberships, siteVisits, fieldReports,
  evidence, verifications, invoices, paymentRequests, reminders, escalations,
  v2Automations, v2Notifications,
} from './v2'
import { objectives, workModifications } from './v3'

/**
 * ILLUSTRATIVE DEMONSTRATION DATASET
 * --------------------------------
 * No value in this dataset is a confirmed Synapse operational fact. Yasmina Garden is
 * referenced as the demonstration project with illustrative progress, dates, budgets and
 * people. All other projects and tenants are fictional. See 00-governance/SOURCE_REGISTER.md.
 */
export const seedState: AppState = {
  lang: 'en',
  organizationId: 'org-synapse',
  projectId: 'p-yasmina',
  participantId: 'pa-agent',
  organizations,
  users,
  teams,
  clients,
  mandates,
  projects,
  milestones,
  tasks,
  documents,
  documentVersions,
  stakeholders,
  actions,
  issues,
  risks,
  decisions,
  financials,
  workflowTemplates,
  workflowRuns,
  automations: [...automations, ...v2Automations],
  automationRuns,
  notifications: [...notifications, ...v2Notifications],
  audit,
  aiHistory,
  departments,
  participants,
  orgMemberships,
  projectMemberships,
  siteVisits,
  fieldReports,
  evidence,
  verifications,
  invoices,
  paymentRequests,
  reminders,
  escalations,
  objectives,
  workModifications,
  settings,
}

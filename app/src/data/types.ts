export type Lang = 'en' | 'fr'

/** Localized string. Seeded demo content carries both locales. */
export interface L {
  en: string
  fr: string
}
export const l = (en: string, fr: string): L => ({ en, fr })
export const loc = (value: L, lang: Lang): string => value[lang]

export type OrgKind = 'synapse' | 'demo'
export type ProjectCategory = 'mixed-use' | 'hospitality' | 'residential' | 'commercial'
/** ILLUSTRATIVE engagement statuses for the demonstration dataset. */
export type ClientStatus = 'active' | 'prospective' | 'closed'
export type MandateStatus = 'active' | 'proposed' | 'on-hold' | 'completed'
export type ProjectPhase =
  | 'intake'
  | 'definition'
  | 'planning'
  | 'design'
  | 'procurement'
  | 'execution'
  | 'handover'
  | 'closed'
export type Health = 'on-track' | 'attention' | 'at-risk'
export type Priority = 'low' | 'medium' | 'high' | 'critical'
export type TaskStatus = 'todo' | 'in-progress' | 'blocked' | 'done'
export type DocStatus = 'draft' | 'in-review' | 'approved' | 'superseded'
export type DocAccess = 'project' | 'restricted' | 'finance' | 'external'
export type DocCategory =
  | 'design'
  | 'technical'
  | 'permits'
  | 'finance'
  | 'procurement'
  | 'reports'
  | 'validation'
  | 'legal'
export type StakeholderType =
  | 'client'
  | 'investor'
  | 'bank'
  | 'architect'
  | 'engineering'
  | 'contractor'
  | 'subcontractor'
  | 'consultant'
  | 'supplier'
  | 'fieldAgent'
  | 'authority'
  | 'internal'
export type AccessLevel = 'full' | 'shared' | 'restricted'
export type ActionStatus = 'open' | 'in-progress' | 'blocked' | 'done'
export type IssueStatus = 'open' | 'investigating' | 'mitigated' | 'closed'
export type RiskStatus = 'open' | 'monitoring' | 'mitigated' | 'accepted' | 'closed'
export type DecisionStatus = 'pending' | 'approved' | 'rejected' | 'deferred'
export type RunStatus = 'in-progress' | 'completed'
export type AutomationStatus = 'active' | 'paused' | 'attention'
export type AutomationRunStatus = 'completed' | 'failed' | 'awaiting-approval' | 'running'
export type Origin = 'human' | 'system' | 'ai' | 'automation'

/* ── V3: objectives and work modifications (illustrative, additive) ── */
export type ObjectiveStatus = 'not-started' | 'in-progress' | 'completed' | 'delayed'
export type ModificationStatus =
  | 'requested' | 'under-review' | 'approved' | 'rejected'
  | 'assigned' | 'in-progress' | 'completed' | 'verified'
export type ModificationType = 'instruction-change' | 'additional-work'

export interface Organization {
  id: string
  name: string
  shortName: string
  kind: OrgKind
  plan: L
  location: L
  accent: string
}

/**
 * Fictional demonstration client. No value here is a confirmed Synapse client fact.
 * Used to make the client → mandate → project relationship navigable in the prototype.
 */
export interface Client {
  id: string
  organizationId: string
  name: string
  shortName: string
  sector: L
  location: L
  status: ClientStatus
  contactId?: string
  summary: L
  relationship: L
  accent: string
}

/** A prospective or active engagement, with illustrative objectives and scope. */
export interface Mandate {
  id: string
  organizationId: string
  clientId: string
  code: string
  title: L
  status: MandateStatus
  leadId: string
  objectives: L[]
  scope: L[]
  exclusions: L[]
  successMeasures: L[]
  projectIds: string[]
  startDate: string
  reviewDate: string
  summary: L
}

export type OrgRole =
  | 'owner'
  | 'org-admin'
  | 'project-director'
  | 'project-admin'
  | 'finance'
  | 'reviewer'
  | 'auditor'

export interface User {
  id: string
  organizationId: string
  name: string
  title: L
  role: OrgRole
  email: string
  teamId: string
  tone: string
}

export interface Team {
  id: string
  organizationId: string
  name: L
  focus: L
  leadId: string
  memberIds: string[]
}

export interface Project {
  id: string
  organizationId: string
  code: string
  name: string
  location: L
  category: ProjectCategory
  phase: ProjectPhase
  health: Health
  /** ILLUSTRATIVE completion figure. Never a confirmed project fact. */
  progress: number
  ownerId: string
  startDate: string
  targetDate: string
  summary: L
  nextMilestoneId: string
  demonstration: boolean
  /** Demonstration journey flag — marks the flagship walkthrough, not a business fact. */
  flagship?: boolean
  components: L[]
  accent: string
}

export interface Milestone {
  id: string
  projectId: string
  name: L
  dueDate: string
  status: 'done' | 'in-progress' | 'upcoming' | 'late'
  progress: number
}

export interface Task {
  id: string
  projectId: string
  milestoneId: string
  title: L
  ownerId: string
  dueDate: string
  priority: Priority
  status: TaskStatus
  progress: number
  category: L
  dependsOn?: string
}

export interface DocumentVersion {
  id: string
  documentId: string
  version: string
  authorId: string
  date: string
  note: L
}

export interface Document {
  id: string
  organizationId: string
  projectId: string
  title: L
  category: DocCategory
  status: DocStatus
  version: string
  ownerId: string
  updatedAt: string
  size: string
  access: DocAccess
  description: L
  tags: string[]
  linkedTo?: L
  aiClassification?: L
}

export interface Stakeholder {
  id: string
  organizationId: string
  projectIds: string[]
  name: string
  company: string
  type: StakeholderType
  role: L
  email: string
  phone: string
  access: AccessLevel
  lastContact: string
  communications: { date: string; subject: L; channel: string }[]
  /** Illustrative coordination responsibility in the demonstration dataset. */
  responsibilities: L[]
  /** Document IDs this stakeholder contributes to or signs off. */
  deliverableIds: string[]
  /** Synapse counterpart (user ID) — the coordination relationship. */
  linkedUserId?: string
  /** Stakeholder or user ID this party reports to / coordinates with. */
  reportsTo?: string
  /** Optional link to a fictional demonstration client. */
  clientId?: string
  relationship: L
}

export interface Action {
  id: string
  projectId: string
  title: L
  ownerId: string
  dueDate: string
  priority: Priority
  status: ActionStatus
  linkedType?: 'document' | 'task' | 'decision' | 'risk' | 'issue' | 'milestone'
  linkedId?: string
  /** Optional external stakeholder owner for demonstration coordination views. */
  stakeholderId?: string
  createdBy: string
  createdAt: string
  source: Origin
}

export interface Issue {
  id: string
  projectId: string
  title: L
  severity: Priority
  ownerId: string
  status: IssueStatus
  description: L
  openedAt: string
}

export interface Risk {
  id: string
  projectId: string
  title: L
  probability: 'low' | 'medium' | 'high'
  impact: 'low' | 'medium' | 'high'
  mitigation: L
  ownerId: string
  status: RiskStatus
}

export interface Decision {
  id: string
  projectId: string
  title: L
  context: L
  requestedBy: string
  authority: OrgRole
  dueDate: string
  status: DecisionStatus
  recommendation: L
  options: L[]
  decidedAt?: string
  decisionNote?: string
}

export interface FinancialRecord {
  id: string
  projectId: string
  category: DocCategory
  label: L
  planned: number
  committed: number
  actual: number
  currency: 'MAD'
  status: 'planned' | 'committed' | 'invoiced' | 'paid'
  note?: L
}

export interface ChecklistItem {
  id: string
  label: L
  required: boolean
  done: boolean
}

export interface WorkflowTemplate {
  id: string
  organizationId: string
  name: L
  cadence: 'daily' | 'weekly' | 'milestone'
  description: L
  items: { id: string; label: L; required: boolean }[]
}

export interface WorkflowRun {
  id: string
  projectId: string
  templateId: string
  date: string
  assigneeId: string
  status: RunStatus
  items: ChecklistItem[]
}

export interface Automation {
  id: string
  name: L
  purpose: L
  trigger: L
  inputs: L[]
  status: AutomationStatus
  lastRunAt: string
  requiresApproval: boolean
  category: L
}

export interface AutomationRun {
  id: string
  automationId: string
  projectId: string
  startedAt: string
  durationMs: number
  status: AutomationRunStatus
  summary: L
  recordsProcessed: number
  warnings: L[]
  requiresApproval: boolean
}

export interface Notification {
  id: string
  type: 'approval' | 'document' | 'overdue' | 'milestone' | 'ai' | 'automation'
    | 'fieldReport' | 'verification' | 'payment' | 'reminder' | 'escalation'
    | 'objective' | 'modification'
  title: L
  projectId?: string
  at: string
  read: boolean
  href?: string
}

export interface AuditEvent {
  id: string
  organizationId: string
  actorId: string
  action: string
  targetType: string
  targetId: string
  targetLabel: L
  at: string
  origin: Origin
}

export type AITask =
  | 'summary' | 'document' | 'extract' | 'risks' | 'actions' | 'report'
  | 'fieldReport' | 'issue' | 'duplicate' | 'department' | 'executive' | 'operationalReport'
  | 'objective' | 'modificationImpact' | 'operational'

export interface AIFinding {
  label: L
  detail: L
  tone: 'neutral' | 'warning' | 'risk' | 'positive'
}

export interface AISuggestion {
  id: string
  title: L
  rationale: L
  kind: 'action' | 'risk' | 'issue' | 'department' | 'verification'
  /** Optional proposed responsible party / department / deadline for the accept flow. */
  responsibleId?: string
  suggestedDueDate?: string
}

export interface AISource {
  type: 'document' | 'task' | 'risk' | 'decision' | 'milestone' | 'fieldReport' | 'observation' | 'issue'
    | 'objective' | 'modification'
  id: string
  label: L
}

export interface AIRun {
  id: string
  projectId: string
  task: AITask
  prompt?: string
  generatedAt: string
  model: 'simulation-v1'
  simulated: true
  summary: L
  findings: AIFinding[]
  suggestions: AISuggestion[]
  sources: AISource[]
  disclaimer: L
}

export interface AIHistoryEntry {
  id: string
  projectId: string
  task: AITask
  at: string
  accepted: number
  dismissed: number
}

export interface ApprovalItem {
  id: string
  kind: 'document' | 'decision' | 'paymentRequest' | 'verification' | 'modification'
  refId: string
  projectId: string
  title: L
  requestedBy: string
  dueDate: string
  context: L
  step: L
}

export interface DerivedAlert {
  id: string
  projectId: string
  severity: 'critical' | 'high' | 'medium'
  title: L
  detail: L
  sourceType: 'task' | 'action' | 'document' | 'risk' | 'milestone'
  sourceId: string
}

/* ── V2 additions: all ILLUSTRATIVE demonstration records ─────────────
   These types extend V1 without changing any existing entity. Nothing here represents
   a real payment, real file storage, real identity or production permission. */

export type ParticipantType =
  | 'owner' | 'client' | 'contractor' | 'subcontractor' | 'architect' | 'engineer'
  | 'consultant' | 'supplier' | 'fieldAgent' | 'synapseStaff'

export interface Department {
  id: string
  organizationId: string
  name: L
  focus: L
  headId: string
  participantIds: string[]
}

export interface Participant {
  id: string
  organizationId: string
  name: string
  type: ParticipantType
  company: string
  role: L
  email: string
  projectIds: string[]
  departmentId?: string
  userId?: string
  stakeholderId?: string
  tone: string
}

export interface OrgMembership {
  id: string
  organizationId: string
  userId: string
  participantType: ParticipantType
  status: 'active' | 'invited' | 'inactive'
  joinedAt: string
  invitedBy: string
  scope: L
}

export interface ProjectMembership {
  id: string
  organizationId: string
  projectId: string
  participantId: string
  role: L
  scope: L
  status: 'active' | 'invited'
}

export interface SiteVisit {
  id: string
  organizationId: string
  projectId: string
  participantId: string
  date: string
  location: L
  purpose: L
  status: 'planned' | 'in-progress' | 'completed'
  reportId?: string
}

export type ObservationType =
  | 'work-completed' | 'unfinished-work' | 'problem' | 'delay' | 'commitment' | 'follow-up'

export interface Observation {
  id: string
  reportId: string
  type: ObservationType
  title: L
  detail: L
  workStatus: 'complete' | 'incomplete' | 'not-applicable'
  responsibleId?: string
  responsibleLabel?: L
  dueDate?: string
  evidenceIds: string[]
  followUpIds: string[]
  createdAt: string
}

export type FieldReportStatus = 'draft' | 'submitted' | 'ai-analysed' | 'under-review' | 'accepted' | 'rejected'

export interface FieldReport {
  id: string
  organizationId: string
  projectId: string
  visitId?: string
  title: L
  reportDate: string
  submittedBy: string
  status: FieldReportStatus
  summary: L
  observations: Observation[]
  aiSummary?: L
  reviewedBy?: string
  reviewedAt?: string
}

/** Photo/evidence placeholder. Only a file name and caption are stored — no binary data. */
export interface Evidence {
  id: string
  organizationId: string
  projectId: string
  reportId?: string
  observationId?: string
  title: L
  fileName: string
  kind: 'photo' | 'document'
  capturedAt: string
  submittedBy: string
  note: L
  verified: boolean
  simulated: true
}

export interface Verification {
  id: string
  organizationId: string
  projectId: string
  targetType: 'action' | 'issue' | 'observation'
  targetId: string
  verifierId: string
  outcome: 'passed' | 'failed'
  at: string
  note: L
  evidenceId?: string
}

export type PaymentStatus =
  | 'draft' | 'submitted' | 'in-review' | 'missing-info' | 'approved' | 'rejected' | 'recorded'

export interface Invoice {
  id: string
  organizationId: string
  projectId: string
  number: string
  vendorId?: string
  vendor: string
  amount: number
  currency: 'MAD'
  invoiceDate: string
  dueDate: string
  documentIds: string[]
  note: L
}

export interface PaymentRequest {
  id: string
  organizationId: string
  projectId: string
  title: L
  amount: number
  currency: 'MAD'
  requesterId: string
  invoiceId?: string
  dueDate: string
  status: PaymentStatus
  supportingDocIds: string[]
  missingDocs: L[]
  submittedAt: string
  reviewedBy?: string
  reviewedAt?: string
  reviewNote?: string
  /** Administrative reference only. No payment is executed in the prototype. */
  paymentReference?: string
  reminderCount: number
}

export interface Reminder {
  id: string
  organizationId: string
  projectId?: string
  targetType: string
  targetId: string
  recipientId: string
  dueDate: string
  channel: 'in-app'
  status: 'scheduled' | 'sent' | 'dismissed'
  note: L
  sentAt?: string
}

export interface Escalation {
  id: string
  organizationId: string
  projectId?: string
  targetType: string
  targetId: string
  level: 1 | 2 | 3
  reason: L
  at: string
  actorId: string
  recipientId: string
  status: 'open' | 'acknowledged' | 'resolved'
}

export interface Settings {
  notificationsEmail: boolean
  notificationsApprovals: boolean
  notificationsWeekly: boolean
  notificationsFieldReports: boolean
  notificationsVerifications: boolean
  notificationsPayments: boolean
  notificationsReminders: boolean
  notificationsEscalations: boolean
  notificationsObjectives: boolean
  notificationsModifications: boolean
  weekStart: 'monday' | 'sunday'
}


export interface Objective {
  id: string
  organizationId: string
  projectId: string
  title: L
  description: L
  departmentId: string
  responsibleIds: string[]
  startDate: string
  targetDate: string
  priority: 'low' | 'medium' | 'high'
  criteria: L[]
  progress: number
  status: ObjectiveStatus
  documentIds: string[]
  verificationId?: string
  createdAt: string
}

export interface ModificationHistoryEntry {
  status: ModificationStatus
  at: string
  note?: string
}

export interface WorkModification {
  id: string
  organizationId: string
  projectId: string
  type: ModificationType
  title: L
  affectedParticipantId: string
  location: L
  originalInstruction: L
  newInstruction: L
  reason: L
  requesterId: string
  approvalAuthorityId?: string
  priority: 'low' | 'medium' | 'high'
  requestDate: string
  deadline: string
  supportingDocIds: string[]
  status: ModificationStatus
  reviewNote?: string
  reviewedBy?: string
  assignmentId?: string
  completionNote?: string
  history: ModificationHistoryEntry[]
  impact?: {
    estAdditionalCost?: number
    estTimeImpactDays?: number
    budgetImpact?: number
    deadlineImpactDays?: number
    approvalDecision?: string
  }
}
export interface AppState {
  lang: Lang
  organizationId: string
  projectId: string
  organizations: Organization[]
  users: User[]
  teams: Team[]
  clients: Client[]
  mandates: Mandate[]
  projects: Project[]
  milestones: Milestone[]
  tasks: Task[]
  documents: Document[]
  documentVersions: DocumentVersion[]
  stakeholders: Stakeholder[]
  actions: Action[]
  issues: Issue[]
  risks: Risk[]
  decisions: Decision[]
  financials: FinancialRecord[]
  workflowTemplates: WorkflowTemplate[]
  workflowRuns: WorkflowRun[]
  automations: Automation[]
  automationRuns: AutomationRun[]
  notifications: Notification[]
  audit: AuditEvent[]
  aiHistory: AIHistoryEntry[]
  // V2 additions
  participantId: string
  departments: Department[]
  participants: Participant[]
  orgMemberships: OrgMembership[]
  projectMemberships: ProjectMembership[]
  siteVisits: SiteVisit[]
  fieldReports: FieldReport[]
  evidence: Evidence[]
  verifications: Verification[]
  invoices: Invoice[]
  paymentRequests: PaymentRequest[]
  reminders: Reminder[]
  escalations: Escalation[]
  // V3 additions
  objectives: Objective[]
  workModifications: WorkModification[]
  settings: Settings
}

export interface NewActionInput {
  projectId: string
  title: string
  ownerId: string
  dueDate: string
  priority: Priority
  linkedType?: Action['linkedType']
  linkedId?: string
}

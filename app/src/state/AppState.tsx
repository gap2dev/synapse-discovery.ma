import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { seedState } from '@/data/seed'
import type {
  Action,
  AppState,
  ApprovalItem,
  AuditEvent,
  DecisionStatus,
  DerivedAlert,
  DocStatus,
  Lang,
  NewActionInput,
  OrgRole,
  Priority,
  TaskStatus,
} from '@/data/types'
import { l } from '@/data/types'
import { uid } from '@/lib/utils'

const STORAGE_KEY = 'synapse-os-demo-v1'

interface Persisted {
  state: AppState
  role: OrgRole
}

export interface Toast {
  id: string
  message: string
  tone: 'default' | 'success' | 'warning'
}

export type ActionInput = NewActionInput & { source?: Action['source']; createdBy?: string }

type Event =
  | { type: 'lang'; lang: Lang }
  | { type: 'organization'; id: string }
  | { type: 'project'; id: string }
  | { type: 'role'; role: OrgRole }
  | { type: 'task-status'; id: string; status: TaskStatus }
  | { type: 'task-assignee'; id: string; ownerId: string }
  | { type: 'task-progress'; id: string; progress: number }
  | { type: 'task-create'; input: { projectId: string; milestoneId: string; title: string; ownerId: string; dueDate: string; priority: Priority } }
  | { type: 'automation-run'; automationId: string; projectId: string }
  | { type: 'action-create'; input: ActionInput }
  | { type: 'action-status'; id: string; status: Action['status'] }
  | { type: 'action-assignee'; id: string; ownerId: string }
  | { type: 'document-status'; id: string; status: DocStatus }
  | { type: 'document-access'; id: string; access: AppState['documents'][number]['access'] }
  | { type: 'document-classification'; id: string }
  | { type: 'document-add'; input: Pick<AppState['documents'][number], 'projectId' | 'title' | 'category' | 'access' | 'description'> }
  | { type: 'checklist'; runId: string; itemId: string }
  | { type: 'workflow-start'; templateId: string; projectId: string; assigneeId: string }
  | { type: 'decision'; id: string; status: DecisionStatus; note: string }
  | { type: 'notification-read'; id: string }
  | { type: 'notifications-read-all' }
  | { type: 'settings'; patch: Partial<AppState['settings']> }
  | { type: 'ai-accepted'; projectId: string; task: AppState['aiHistory'][number]['task']; suggestion: ActionInput }
  | { type: 'ai-dismissed'; projectId: string; task: AppState['aiHistory'][number]['task'] }
  // V2 events — additive; every V1 event above remains unchanged.
  | { type: 'participant'; id: string }
  | { type: 'field-report-create'; input: { projectId: string; visitId?: string; title: string; summary: string; observations: { type: AppState['fieldReports'][number]['observations'][number]['type']; title: string; detail: string; workStatus: AppState['fieldReports'][number]['observations'][number]['workStatus']; responsibleId?: string; dueDate?: string }[] } }
  | { type: 'field-report-status'; id: string; status: AppState['fieldReports'][number]['status']; reviewedBy?: string }
  | { type: 'evidence-submit'; input: { projectId: string; reportId?: string; observationId?: string; title: string; fileName: string; note: string } }
  | { type: 'verification-record'; input: { projectId: string; targetType: AppState['verifications'][number]['targetType']; targetId: string; outcome: AppState['verifications'][number]['outcome']; note: string; evidenceId?: string } }
  | { type: 'issue-create'; input: { projectId: string; title: string; description: string; severity: Priority; ownerId: string } }
  | { type: 'issue-status'; id: string; status: AppState['issues'][number]['status'] }
  | { type: 'payment-request-create'; input: { projectId: string; title: string; amount: number; requesterId: string; invoiceId?: string; dueDate: string; supportingDocIds: string[] } }
  | { type: 'payment-request-status'; id: string; status: AppState['paymentRequests'][number]['status']; note?: string; reviewerId?: string }
  | { type: 'reminder-create'; input: { projectId?: string; targetType: string; targetId: string; recipientId: string; dueDate: string; note: string } }
  | { type: 'reminder-send'; id: string }
  | { type: 'escalation-record'; input: { projectId?: string; targetType: string; targetId: string; reason: string; recipientId: string; level: 1 | 2 | 3 } }
  // V3: objectives + work modifications
  | { type: 'objective-create'; input: { projectId: string; title: string; description: string; departmentId: string; responsibleIds: string[]; startDate: string; targetDate: string; priority: 'low' | 'medium' | 'high'; criteria: string[]; status: 'not-started' | 'in-progress' | 'completed' | 'delayed'; progress: number } }
  | { type: 'objective-status'; id: string; status: 'not-started' | 'in-progress' | 'completed' | 'delayed' }
  | { type: 'objective-progress'; id: string; progress: number }
  | { type: 'modification-create'; input: { projectId: string; type: 'instruction-change' | 'additional-work'; title: string; affectedParticipantId: string; location: string; originalInstruction: string; newInstruction: string; reason: string; priority: 'low' | 'medium' | 'high'; requestDate: string; deadline: string; supportingDocIds?: string[]; impact?: { estAdditionalCost?: number; estTimeImpactDays?: number; budgetImpact?: number; deadlineImpactDays?: number; approvalDecision?: string } } }
  | { type: 'modification-status'; id: string; status: 'requested' | 'under-review' | 'approved' | 'rejected' | 'assigned' | 'in-progress' | 'completed' | 'verified'; note?: string; reviewedBy?: string }
  | { type: 'modification-assign'; id: string; taskId?: string }
  | { type: 'modification-complete'; id: string; note?: string }
  | { type: 'modification-verify'; id: string; note?: string }
  | { type: 'audit'; event: Omit<AuditEvent, 'id'> }
  | { type: 'reset' }

function auditEvent(
  state: AppState,
  event: Omit<AuditEvent, 'id'>,
): AuditEvent[] {
  return [{ ...event, id: uid('ae') }, ...state.audit].slice(0, 300)
}

function projectOf(state: AppState, projectId: string) {
  return state.projects.find((p) => p.id === projectId)
}

/** V2: attribute new events to the selected demo participant where possible. */
function activeActor(state: AppState) {
  const participant = state.participants.find((p) => p.id === state.participantId)
  return participant?.userId ?? 'u-nadia'
}

/** V2: every operational transition can raise an in-app notification (simulated, local only). */
function notified(
  state: AppState,
  n: Omit<AppState['notifications'][number], 'id' | 'at' | 'read'>,
): AppState['notifications'] {
  // V2/V3 notification preferences gate the new notification types only.
  const preferenceKey =
    n.type === 'fieldReport' ? 'notificationsFieldReports' :
    n.type === 'verification' ? 'notificationsVerifications' :
    n.type === 'payment' ? 'notificationsPayments' :
    n.type === 'reminder' ? 'notificationsReminders' :
    n.type === 'escalation' ? 'notificationsEscalations' :
    n.type === 'objective' ? 'notificationsObjectives' :
    n.type === 'modification' ? 'notificationsModifications' :
    null
  if (preferenceKey && !state.settings[preferenceKey as keyof typeof state.settings]) return state.notifications
  return [{ ...n, id: uid('nv'), at: new Date().toISOString(), read: false }, ...state.notifications]
}

function reducer(state: AppState, event: Event): AppState {
  switch (event.type) {
    case 'lang':
      return { ...state, lang: event.lang }

    case 'organization': {
      const org = state.organizations.find((o) => o.id === event.id)
      if (!org) return state
      const firstProject = state.projects.find((p) => p.organizationId === event.id && !p.demonstration)
      const anyProject = state.projects.find((p) => p.organizationId === event.id)
      return { ...state, organizationId: event.id, projectId: (firstProject ?? anyProject ?? state.projects[0]).id }
    }

    case 'project':
      return { ...state, projectId: event.id }

    case 'role':
      return state

    case 'task-status': {
      const task = state.tasks.find((t) => t.id === event.id)
      if (!task) return state
      const progress =
        event.status === 'done' ? 100 : event.status === 'todo' ? Math.min(task.progress, 10) : Math.max(task.progress, 15)
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === event.id ? { ...t, status: event.status, progress } : t)),
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'task.status.updated',
          targetType: 'task',
          targetId: task.id,
          targetLabel: task.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'task-assignee': {
      const task = state.tasks.find((t) => t.id === event.id)
      if (!task) return state
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === event.id ? { ...t, ownerId: event.ownerId } : t)),
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'task.assignee.updated',
          targetType: 'task',
          targetId: task.id,
          targetLabel: task.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'task-progress':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === event.id ? { ...t, progress: event.progress } : t)),
      }

    case 'task-create': {
      const { input } = event
      const task: AppState['tasks'][number] = {
        id: uid('t'),
        projectId: input.projectId,
        milestoneId: input.milestoneId,
        title: l(input.title, input.title),
        ownerId: input.ownerId,
        dueDate: input.dueDate,
        priority: input.priority,
        status: 'todo',
        progress: 0,
        category: l('Operations', 'Opérations'),
      }
      return {
        ...state,
        tasks: [task, ...state.tasks],
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'task.created',
          targetType: 'task',
          targetId: task.id,
          targetLabel: task.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'action-create': {
      const { input } = event
      const action: Action = {
        id: uid('a'),
        projectId: input.projectId,
        title: l(input.title, input.title),
        ownerId: input.ownerId,
        dueDate: input.dueDate,
        priority: input.priority,
        status: 'open',
        linkedType: input.linkedType,
        linkedId: input.linkedId,
        createdBy: input.createdBy ?? 'u-nadia',
        createdAt: new Date().toISOString().slice(0, 10),
        source: input.source ?? 'human',
      }
      return {
        ...state,
        actions: [action, ...state.actions],
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: action.createdBy,
          action: input.source === 'ai' ? 'action.created.from_ai_suggestion' : 'action.created',
          targetType: 'action',
          targetId: action.id,
          targetLabel: action.title,
          at: new Date().toISOString(),
          origin: action.source,
        }),
      }
    }

    case 'action-status': {
      const action = state.actions.find((a) => a.id === event.id)
      if (!action) return state
      return {
        ...state,
        actions: state.actions.map((a) => (a.id === event.id ? { ...a, status: event.status } : a)),
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'action.status.updated',
          targetType: 'action',
          targetId: action.id,
          targetLabel: action.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'action-assignee':
      return {
        ...state,
        actions: state.actions.map((a) => (a.id === event.id ? { ...a, ownerId: event.ownerId } : a)),
      }

    case 'document-status': {
      const doc = state.documents.find((d) => d.id === event.id)
      if (!doc) return state
      return {
        ...state,
        documents: state.documents.map((d) => (d.id === event.id ? { ...d, status: event.status } : d)),
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: `document.status.${event.status}`,
          targetType: 'document',
          targetId: doc.id,
          targetLabel: doc.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'document-access':
      return {
        ...state,
        documents: state.documents.map((d) => (d.id === event.id ? { ...d, access: event.access } : d)),
      }

    case 'document-classification': {
      const doc = state.documents.find((d) => d.id === event.id)
      if (!doc) return state
      return {
        ...state,
        documents: state.documents.map((d) =>
          d.id === event.id
            ? {
                ...d,
                aiClassification: l(
                  `${doc.category} · Confirmed by human reviewer`,
                  `${doc.category} · Confirmé par un relecteur humain`,
                ),
              }
            : d,
        ),
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'document.classification.confirmed',
          targetType: 'document',
          targetId: doc.id,
          targetLabel: doc.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'document-add': {
      const { input } = event
      const doc: AppState['documents'][number] = {
        id: uid('d'),
        organizationId: state.organizationId,
        projectId: input.projectId,
        title: input.title,
        category: input.category,
        status: 'in-review',
        version: 'v1',
        ownerId: 'u-nadia',
        updatedAt: new Date().toISOString().slice(0, 10),
        size: '1.0 MB',
        access: input.access,
        description: input.description,
        tags: ['new', 'simulated-upload'],
      }
      return {
        ...state,
        documents: [doc, ...state.documents],
        documentVersions: [
          {
            id: uid('dv'),
            documentId: doc.id,
            version: 'v1',
            authorId: 'u-nadia',
            date: doc.updatedAt,
            note: l('Simulated upload for demonstration', 'Ajout simulé pour la démonstration'),
          },
          ...state.documentVersions,
        ],
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'document.uploaded',
          targetType: 'document',
          targetId: doc.id,
          targetLabel: doc.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'checklist': {
      const run = state.workflowRuns.find((r) => r.id === event.runId)
      if (!run) return state
      const items = run.items.map((item) => (item.id === event.itemId ? { ...item, done: !item.done } : item))
      const requiredDone = items.every((item) => !item.required || item.done)
      const status = requiredDone ? 'completed' : 'in-progress'
      return {
        ...state,
        workflowRuns: state.workflowRuns.map((r) => (r.id === event.runId ? { ...r, items, status } : r)),
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'workflow.item.toggled',
          targetType: 'workflow-run',
          targetId: run.id,
          targetLabel: l('Daily operations routine', 'Routine opérationnelle quotidienne'),
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'workflow-start': {
      const template = state.workflowTemplates.find((t) => t.id === event.templateId)
      if (!template) return state
      const run: AppState['workflowRuns'][number] = {
        id: uid('run'),
        projectId: event.projectId,
        templateId: template.id,
        date: new Date().toISOString().slice(0, 10),
        assigneeId: event.assigneeId,
        status: 'in-progress',
        items: template.items.map((item) => ({ ...item, id: uid('item'), done: false })),
      }
      return {
        ...state,
        workflowRuns: [run, ...state.workflowRuns],
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'workflow.run.started',
          targetType: 'workflow-run',
          targetId: run.id,
          targetLabel: template.name,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'decision': {
      const decision = state.decisions.find((d) => d.id === event.id)
      if (!decision) return state
      return {
        ...state,
        decisions: state.decisions.map((d) =>
          d.id === event.id
            ? {
                ...d,
                status: event.status,
                decidedAt: new Date().toISOString().slice(0, 10),
                decisionNote: event.note,
              }
            : d,
        ),
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: `decision.${event.status}`,
          targetType: 'decision',
          targetId: decision.id,
          targetLabel: decision.title,
          at: new Date().toISOString(),
          origin: 'human',
        }),
      }
    }

    case 'notification-read':
      return {
        ...state,
        notifications: state.notifications.map((n) => (n.id === event.id ? { ...n, read: true } : n)),
      }

    case 'notifications-read-all':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }

    case 'settings':
      return { ...state, settings: { ...state.settings, ...event.patch } }

    case 'ai-accepted': {
      const action: Action = {
        id: uid('a'),
        projectId: event.projectId,
        title: l(event.suggestion.title, event.suggestion.title),
        ownerId: event.suggestion.ownerId,
        dueDate: event.suggestion.dueDate,
        priority: event.suggestion.priority,
        status: 'open',
        createdBy: 'u-nadia',
        createdAt: new Date().toISOString().slice(0, 10),
        source: 'ai',
      }
      return {
        ...state,
        actions: [action, ...state.actions],
        aiHistory: [
          {
            id: uid('aih'),
            projectId: event.projectId,
            task: event.task,
            at: new Date().toISOString(),
            accepted: 1,
            dismissed: 0,
          },
          ...state.aiHistory,
        ],
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'ai.suggestion.accepted',
          targetType: 'action',
          targetId: action.id,
          targetLabel: action.title,
          at: new Date().toISOString(),
          origin: 'ai',
        }),
      }
    }

    case 'ai-dismissed':
      return {
        ...state,
        aiHistory: [
          {
            id: uid('aih'),
            projectId: event.projectId,
            task: event.task,
            at: new Date().toISOString(),
            accepted: 0,
            dismissed: 1,
          },
          ...state.aiHistory,
        ],
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'u-nadia',
          action: 'ai.suggestion.dismissed',
          targetType: 'ai',
          targetId: uid('ai'),
          targetLabel: l('AI suggestion', 'Suggestion IA'),
          at: new Date().toISOString(),
          origin: 'ai',
        }),
      }

    case 'automation-run': {
      const automation = state.automations.find((a) => a.id === event.automationId)
      if (!automation) return state
      const summaries: Record<string, { en: string; fr: string }> = {
        'aut-doc': {
          en: '2 documents classified, 1 routed for technical review. 1 classification requires human confirmation.',
          fr: '2 documents classés, 1 routé pour revue technique. 1 classification nécessite une confirmation humaine.',
        },
        'aut-digest': {
          en: 'Digest compiled for 3 project administrators with 6 alerts and 2 pending approvals.',
          fr: 'Synthèse compilée pour 3 administrateurs projet avec 6 alertes et 2 approbations en attente.',
        },
        'aut-escalate': {
          en: '1 overdue action escalated to its owner and the project director.',
          fr: '1 action en retard escaladée à son responsable et au directeur de projet.',
        },
        'aut-approval': {
          en: '2 approvals routed to authorised approvers. 1 decision remains without an available approver.',
          fr: '2 approbations routées vers les approbateurs habilités. 1 décision reste sans approbateur disponible.',
        },
        'aut-variance': {
          en: 'Cost lines checked: no variance above the configured threshold. Report archived.',
          fr: 'Lignes de coûts vérifiées : aucun écart au-delà du seuil configuré. Rapport archivé.',
        },
        'aut-milestone': {
          en: 'Milestone readiness at 86%. 2 open actions flagged for closeout before the gate.',
          fr: 'Préparation du jalon à 86 %. 2 actions ouvertes signalées pour clôture avant le contrôle.',
        },
        'aut-field': {
          en: 'Field report checked: 7 observations grouped, 3 incomplete work items flagged for verification.',
          fr: 'Rapport terrain vérifié : 7 observations regroupées, 3 travaux inachevés signalés pour vérification.',
        },
        'aut-verify': {
          en: 'Verification reminder prepared for 1 field agent. No reminder was delivered externally.',
          fr: 'Rappel de vérification préparé pour 1 agent terrain. Aucun rappel n’a été envoyé à l’externe.',
        },
        'aut-payment': {
          en: '2 payment requests checked: 2 requests have missing supporting documents and need finance follow-up.',
          fr: '2 demandes de paiement vérifiées : 2 demandes ont des pièces manquantes et nécessitent un suivi financier.',
        },
      }
      const text = summaries[automation.id] ?? { en: 'Simulation completed.', fr: 'Simulation terminée.' }
      const run: AppState['automationRuns'][number] = {
        id: uid('ar'),
        automationId: automation.id,
        projectId: event.projectId,
        startedAt: new Date().toISOString(),
        durationMs: 1200 + Math.round(Math.random() * 2600),
        status: automation.requiresApproval ? 'awaiting-approval' : 'completed',
        summary: l(text.en, text.fr),
        recordsProcessed: 2 + Math.round(Math.random() * 5),
        warnings: automation.status === 'attention'
          ? [l('Approval routing reported a configuration warning', 'Le routage d’approbation a signalé un avertissement de configuration')]
          : [],
        requiresApproval: automation.requiresApproval,
      }
      return {
        ...state,
        automationRuns: [run, ...state.automationRuns],
        automations: state.automations.map((a) =>
          a.id === automation.id ? { ...a, lastRunAt: run.startedAt, status: a.status === 'paused' ? 'paused' : 'active' } : a,
        ),
        notifications: [
          {
            id: uid('n'),
            type: 'automation',
            title: l(
              `${automation.name.en}: ${automation.requiresApproval ? 'awaiting human approval' : 'simulation completed'}`,
              `${automation.name.fr} : ${automation.requiresApproval ? 'en attente d’approbation' : 'simulation terminée'}`,
            ),
            projectId: event.projectId,
            at: new Date().toISOString(),
            read: false,
            href: '/automation',
          },
          ...state.notifications,
        ],
        audit: auditEvent(state, {
          organizationId: state.organizationId,
          actorId: 'system',
          action: 'automation.run.simulated',
          targetType: 'automation',
          targetId: automation.id,
          targetLabel: automation.name,
          at: new Date().toISOString(),
          origin: 'automation',
        }),
      }
    }

    /* ── V2: field operations, verification, finance and escalation ── */
    case 'participant':
      return event.id === state.participantId ? state : { ...state, participantId: event.id }

    case 'field-report-create': {
      const { input } = event
      const report: AppState['fieldReports'][number] = {
        id: uid('fr'), organizationId: state.organizationId, projectId: input.projectId,
        visitId: input.visitId, title: l(input.title, input.title),
        reportDate: new Date().toISOString().slice(0, 10), submittedBy: state.participantId,
        status: 'submitted', summary: l(input.summary, input.summary),
        observations: input.observations.map((o) => ({
          id: uid('obs'), reportId: '', type: o.type, title: l(o.title, o.title),
          detail: l(o.detail, o.detail), workStatus: o.workStatus,
          responsibleId: o.responsibleId, dueDate: o.dueDate, evidenceIds: [], followUpIds: [],
          createdAt: new Date().toISOString(),
        })),
      }
      report.observations = report.observations.map((o) => ({ ...o, reportId: report.id }))
      return {
        ...state,
        fieldReports: [report, ...state.fieldReports],
        notifications: notified(state, {
          type: 'fieldReport', title: l('Field report submitted', 'Rapport terrain soumis'),
          projectId: input.projectId, href: '/field',
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'fieldReport.submitted', targetType: 'fieldReport', targetId: report.id,
          targetLabel: report.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'field-report-status': {
      const report = state.fieldReports.find((r) => r.id === event.id)
      if (!report) return state
      return {
        ...state,
        fieldReports: state.fieldReports.map((r) =>
          r.id === event.id
            ? { ...r, status: event.status, reviewedBy: event.reviewedBy, reviewedAt: new Date().toISOString() }
            : r,
        ),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: event.reviewedBy ?? activeActor(state),
          action: `fieldReport.${event.status}`, targetType: 'fieldReport', targetId: report.id,
          targetLabel: report.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'evidence-submit': {
      const { input } = event
      const item: AppState['evidence'][number] = {
        id: uid('ev'), organizationId: state.organizationId, projectId: input.projectId,
        reportId: input.reportId, observationId: input.observationId,
        title: l(input.title, input.title), fileName: input.fileName, kind: 'photo',
        capturedAt: new Date().toISOString(), submittedBy: state.participantId,
        note: l(input.note, input.note), verified: false, simulated: true,
      }
      return {
        ...state,
        evidence: [item, ...state.evidence],
        fieldReports: state.fieldReports.map((r) => ({
          ...r,
          observations: r.observations.map((o) =>
            o.id === input.observationId ? { ...o, evidenceIds: [...o.evidenceIds, item.id] } : o,
          ),
        })),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'evidence.submitted', targetType: 'evidence', targetId: item.id,
          targetLabel: item.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'verification-record': {
      const { input } = event
      const item: AppState['verifications'][number] = {
        id: uid('ver'), organizationId: state.organizationId, projectId: input.projectId,
        targetType: input.targetType, targetId: input.targetId,
        verifierId: state.participantId, outcome: input.outcome,
        at: new Date().toISOString(), note: l(input.note, input.note), evidenceId: input.evidenceId,
      }
      return {
        ...state,
        verifications: [item, ...state.verifications],
        evidence: input.evidenceId
          ? state.evidence.map((e) => (e.id === input.evidenceId ? { ...e, verified: input.outcome === 'passed' } : e))
          : state.evidence,
        notifications: notified(state, {
          type: 'verification',
          title: l(
            input.outcome === 'passed' ? 'Field verification passed' : 'Field verification failed — follow-up required',
            input.outcome === 'passed' ? 'Vérification terrain réussie' : 'Vérification terrain échouée — suivi requis',
          ),
          projectId: input.projectId, href: '/field',
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: `verification.${input.outcome}`, targetType: input.targetType,
          targetId: input.targetId, targetLabel: l('Field verification', 'Vérification terrain'),
          at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'issue-create': {
      const { input } = event
      const issue: AppState['issues'][number] = {
        id: uid('i'), projectId: input.projectId, title: l(input.title, input.title),
        severity: input.severity, ownerId: input.ownerId, status: 'open',
        description: l(input.description, input.description),
        openedAt: new Date().toISOString().slice(0, 10),
      }
      return {
        ...state,
        issues: [issue, ...state.issues],
        notifications: notified(state, {
          type: 'overdue', title: l('New issue requires review', 'Nouveau problème à examiner'),
          projectId: input.projectId, href: `/projects/${input.projectId}?tab=registers`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'issue.created', targetType: 'issue', targetId: issue.id,
          targetLabel: issue.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'issue-status': {
      const issue = state.issues.find((i) => i.id === event.id)
      if (!issue) return state
      return {
        ...state,
        issues: state.issues.map((i) => (i.id === event.id ? { ...i, status: event.status } : i)),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: `issue.status.${event.status}`, targetType: 'issue', targetId: issue.id,
          targetLabel: issue.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'payment-request-create': {
      const { input } = event
      const request: AppState['paymentRequests'][number] = {
        id: uid('pr'), organizationId: state.organizationId, projectId: input.projectId,
        title: l(input.title, input.title), amount: input.amount, currency: 'MAD',
        requesterId: input.requesterId, invoiceId: input.invoiceId, dueDate: input.dueDate,
        status: 'submitted', supportingDocIds: input.supportingDocIds, missingDocs: [],
        submittedAt: new Date().toISOString(), reminderCount: 0,
      }
      return {
        ...state,
        paymentRequests: [request, ...state.paymentRequests],
        notifications: notified(state, {
          type: 'payment', title: l('Payment request submitted for review', 'Demande de paiement soumise pour revue'),
          projectId: input.projectId, href: '/finance',
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'paymentRequest.submitted', targetType: 'paymentRequest', targetId: request.id,
          targetLabel: request.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'payment-request-status': {
      const request = state.paymentRequests.find((p) => p.id === event.id)
      if (!request) return state
      // Missing documentation blocks approval: a payment request can only reach 'approved'.
      if (event.status === 'approved' && request.missingDocs.length > 0) return state
      return {
        ...state,
        paymentRequests: state.paymentRequests.map((p) =>
          p.id === event.id
            ? { ...p, status: event.status, reviewedBy: event.reviewerId ?? activeActor(state), reviewedAt: new Date().toISOString(), reviewNote: event.note ?? '' }
            : p,
        ),
        notifications: notified(state, {
          type: 'payment',
          title: l(
            event.status === 'approved' ? 'Payment request approved for record' : 'Payment request status updated',
            event.status === 'approved' ? 'Demande de paiement approuvée pour enregistrement' : 'Statut de la demande de paiement mis à jour',
          ),
          projectId: request.projectId, href: '/finance',
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: event.reviewerId ?? activeActor(state),
          action: `paymentRequest.${event.status}`, targetType: 'paymentRequest', targetId: request.id,
          targetLabel: request.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'reminder-create': {
      const { input } = event
      const reminder: AppState['reminders'][number] = {
        id: uid('rem'), organizationId: state.organizationId, projectId: input.projectId,
        targetType: input.targetType, targetId: input.targetId, recipientId: input.recipientId,
        dueDate: input.dueDate, channel: 'in-app', status: 'scheduled',
        note: l(input.note, input.note),
      }
      return {
        ...state,
        reminders: [reminder, ...state.reminders],
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'reminder.scheduled', targetType: input.targetType, targetId: input.targetId,
          targetLabel: reminder.note, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'reminder-send': {
      const reminder = state.reminders.find((r) => r.id === event.id)
      if (!reminder) return state
      return {
        ...state,
        reminders: state.reminders.map((r) =>
          r.id === event.id ? { ...r, status: 'sent', sentAt: new Date().toISOString() } : r,
        ),
        paymentRequests: reminder.targetType === 'paymentRequest'
          ? state.paymentRequests.map((p) => (p.id === reminder.targetId ? { ...p, reminderCount: p.reminderCount + 1 } : p))
          : state.paymentRequests,
        notifications: notified(state, {
          type: 'reminder', title: reminder.note, projectId: reminder.projectId, href: '/finance',
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'reminder.sent', targetType: reminder.targetType, targetId: reminder.targetId,
          targetLabel: reminder.note, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'escalation-record': {
      const { input } = event
      const escalation: AppState['escalations'][number] = {
        id: uid('esc'), organizationId: state.organizationId, projectId: input.projectId,
        targetType: input.targetType, targetId: input.targetId, level: input.level,
        reason: l(input.reason, input.reason), at: new Date().toISOString(),
        actorId: activeActor(state), recipientId: input.recipientId, status: 'open',
      }
      return {
        ...state,
        escalations: [escalation, ...state.escalations],
        notifications: notified(state, {
          type: 'escalation', title: l(`Escalation level ${input.level}`, `Escalade niveau ${input.level}`),
          projectId: input.projectId, href: '/finance',
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: `escalation.raised.${input.level}`, targetType: input.targetType,
          targetId: input.targetId, targetLabel: escalation.reason,
          at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    /* ── V3: objectives ── */
    case 'objective-create': {
      const { input } = event
      const objective: AppState['objectives'][number] = {
        id: uid('obj'), organizationId: state.organizationId, projectId: input.projectId,
        title: l(input.title, input.title), description: l(input.description, input.description),
        departmentId: input.departmentId, responsibleIds: input.responsibleIds,
        startDate: input.startDate, targetDate: input.targetDate, priority: input.priority,
        criteria: input.criteria.map((c) => l(c, c)), progress: input.progress, status: input.status,
        documentIds: [], createdAt: new Date().toISOString(),
      }
      return {
        ...state,
        objectives: [objective, ...state.objectives],
        notifications: notified(state, {
          type: 'objective', title: l('New objective created', 'Nouvel objectif créé'),
          projectId: input.projectId, href: `/projects/${input.projectId}?tab=objectives`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'objective.created', targetType: 'objective', targetId: objective.id,
          targetLabel: objective.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'objective-status': {
      const objective = state.objectives.find((o) => o.id === event.id)
      if (!objective) return state
      const progress = event.status === 'completed' ? 100 : event.status === 'not-started' ? 0 : objective.progress
      return {
        ...state,
        objectives: state.objectives.map((o) => o.id === event.id ? { ...o, status: event.status, progress } : o),
        notifications: notified(state, {
          type: 'objective',
          title: l(`Objective status: ${event.status}`, `Statut objectif : ${event.status}`),
          projectId: objective.projectId, href: `/projects/${objective.projectId}?tab=objectives`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: `objective.status.${event.status}`, targetType: 'objective', targetId: objective.id,
          targetLabel: objective.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    case 'objective-progress': {
      const objective = state.objectives.find((o) => o.id === event.id)
      if (!objective) return state
      const progress = Math.max(0, Math.min(100, event.progress))
      const status = progress >= 100 ? 'completed' : objective.status === 'not-started' ? 'in-progress' : objective.status
      return {
        ...state,
        objectives: state.objectives.map((o) => o.id === event.id ? { ...o, progress, status } : o),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'objective.progress.updated', targetType: 'objective', targetId: objective.id,
          targetLabel: objective.title, at: new Date().toISOString(), origin: 'human',
        }),
      }
    }

    /* ── V3: work modifications ── */
    case 'modification-create': {
      const { input } = event
      const now = new Date().toISOString()
      const mod: AppState['workModifications'][number] = {
        id: uid('mod'), organizationId: state.organizationId, projectId: input.projectId,
        type: input.type, title: l(input.title, input.title),
        affectedParticipantId: input.affectedParticipantId,
        location: l(input.location, input.location),
        originalInstruction: l(input.originalInstruction, input.originalInstruction),
        newInstruction: l(input.newInstruction, input.newInstruction),
        reason: l(input.reason, input.reason),
        requesterId: state.participantId, priority: input.priority,
        requestDate: input.requestDate, deadline: input.deadline,
        supportingDocIds: input.supportingDocIds ?? [],
        status: 'requested',
        history: [{ status: 'requested', at: now, note: 'Requested (illustrative).' }],
        impact: input.impact,
      }
      return {
        ...state,
        workModifications: [mod, ...state.workModifications],
        notifications: notified(state, {
          type: 'modification', title: l('Work modification requested', 'Modification de travaux demandée'),
          projectId: input.projectId, href: `/projects/${input.projectId}?tab=modifications`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'modification.requested', targetType: 'modification', targetId: mod.id,
          targetLabel: mod.title, at: now, origin: 'human',
        }),
      }
    }

    case 'modification-status': {
      const mod = state.workModifications.find((m) => m.id === event.id)
      if (!mod) return state
      const now = new Date().toISOString()
      const nextHistory = [...mod.history, { status: event.status, at: now, note: event.note || undefined }]
      return {
        ...state,
        workModifications: state.workModifications.map((m) =>
          m.id === event.id
            ? { ...m, status: event.status, history: nextHistory, reviewNote: event.note ?? m.reviewNote, reviewedBy: event.reviewedBy ?? m.reviewedBy }
            : m,
        ),
        notifications: notified(state, {
          type: 'modification',
          title: l(`Modification ${event.status}`, `Modification ${event.status}`),
          projectId: mod.projectId, href: `/projects/${mod.projectId}?tab=modifications`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: `modification.status.${event.status}`, targetType: 'modification', targetId: mod.id,
          targetLabel: mod.title, at: now, origin: 'human',
        }),
      }
    }

    case 'modification-assign': {
      const mod = state.workModifications.find((m) => m.id === event.id)
      if (!mod) return state
      const now = new Date().toISOString()
      // Auto-create a follow-up task for the affected participant (illustrative, traceable).
      const task: AppState['tasks'][number] = {
        id: event.taskId ?? uid('t'),
        projectId: mod.projectId,
        milestoneId: state.milestones.find((ms) => ms.projectId === mod.projectId)?.id ?? state.milestones[0].id,
        title: l(`Apply approved modification: ${mod.title.en}`, `Appliquer la modification approuvée : ${mod.title.fr}`),
        ownerId: state.participants.find((p) => p.id === mod.affectedParticipantId)?.userId ?? 'u-youssef',
        dueDate: mod.deadline,
        priority: mod.priority === 'high' ? 'high' : 'medium',
        status: 'todo',
        progress: 0,
        category: l('Modification', 'Modification'),
      }
      return {
        ...state,
        tasks: [task, ...state.tasks],
        workModifications: state.workModifications.map((m) =>
          m.id === event.id
            ? { ...m, status: 'assigned', assignmentId: task.id, history: [...m.history, { status: 'assigned' as const, at: now, note: `Assigned as task ${task.id} (illustrative).` }] }
            : m,
        ),
        notifications: notified(state, {
          type: 'modification', title: l('Approved modification assigned', 'Modification approuvée assignée'),
          projectId: mod.projectId, href: `/projects/${mod.projectId}?tab=modifications`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'modification.assigned', targetType: 'modification', targetId: mod.id,
          targetLabel: mod.title, at: now, origin: 'human',
        }),
      }
    }

    case 'modification-complete': {
      const mod = state.workModifications.find((m) => m.id === event.id)
      if (!mod) return state
      const now = new Date().toISOString()
      return {
        ...state,
        workModifications: state.workModifications.map((m) =>
          m.id === event.id
            ? { ...m, status: 'completed', completionNote: event.note, history: [...m.history, { status: 'completed' as const, at: now, note: event.note || undefined }] }
            : m,
        ),
        tasks: mod.assignmentId ? state.tasks.map((t) => t.id === mod.assignmentId ? { ...t, status: 'done', progress: 100 } : t) : state.tasks,
        notifications: notified(state, {
          type: 'modification', title: l('Modification marked completed', 'Modification marquée terminée'),
          projectId: mod.projectId, href: `/projects/${mod.projectId}?tab=modifications`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'modification.completed', targetType: 'modification', targetId: mod.id,
          targetLabel: mod.title, at: now, origin: 'human',
        }),
      }
    }

    case 'modification-verify': {
      const mod = state.workModifications.find((m) => m.id === event.id)
      if (!mod) return state
      const now = new Date().toISOString()
      return {
        ...state,
        workModifications: state.workModifications.map((m) =>
          m.id === event.id
            ? { ...m, status: 'verified', history: [...m.history, { status: 'verified' as const, at: now, note: event.note || undefined }] }
            : m,
        ),
        notifications: notified(state, {
          type: 'modification', title: l('Modification verified', 'Modification vérifiée'),
          projectId: mod.projectId, href: `/projects/${mod.projectId}?tab=modifications`,
        }),
        audit: auditEvent(state, {
          organizationId: state.organizationId, actorId: activeActor(state),
          action: 'modification.verified', targetType: 'modification', targetId: mod.id,
          targetLabel: mod.title, at: now, origin: 'human',
        }),
      }
    }

    case 'audit':
      return { ...state, audit: auditEvent(state, event.event) }

    case 'reset':
      return seedState

    default:
      return state
  }
}

/**
 * Keeps local changes made in an earlier demo session while restoring fields and records
 * added to the seed in a later prototype revision. Without this, a stale localStorage
 * payload would hide the client/mandate data and enriched stakeholder records.
 */
function mergeSeedEntities<T extends { id: string }>(seeded: T[], persisted: T[] | undefined): T[] {
  if (!Array.isArray(persisted)) return seeded
  const byId = new Map(seeded.map((item) => [item.id, item]))
  for (const item of persisted) {
    const base = byId.get(item.id)
    byId.set(item.id, base ? { ...base, ...item } : item)
  }
  return [...byId.values()]
}

function loadPersisted(): Persisted {
  if (typeof window === 'undefined') return { state: seedState, role: 'owner' }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { state: seedState, role: 'owner' }
    const parsed = JSON.parse(raw) as Partial<Persisted>
    if (!parsed.state || !Array.isArray(parsed.state.projects)) return { state: seedState, role: 'owner' }
    const state: AppState = {
      ...seedState,
      ...parsed.state,
      settings: { ...seedState.settings, ...parsed.state.settings },
      clients: mergeSeedEntities(seedState.clients, parsed.state.clients),
      mandates: mergeSeedEntities(seedState.mandates, parsed.state.mandates),
      projects: mergeSeedEntities(seedState.projects, parsed.state.projects),
      stakeholders: mergeSeedEntities(seedState.stakeholders, parsed.state.stakeholders),
      actions: mergeSeedEntities(seedState.actions, parsed.state.actions),
      participants: mergeSeedEntities(seedState.participants, parsed.state.participants),
      departments: mergeSeedEntities(seedState.departments, parsed.state.departments),
      orgMemberships: mergeSeedEntities(seedState.orgMemberships, parsed.state.orgMemberships),
      projectMemberships: mergeSeedEntities(seedState.projectMemberships, parsed.state.projectMemberships),
      siteVisits: mergeSeedEntities(seedState.siteVisits, parsed.state.siteVisits),
      fieldReports: mergeSeedEntities(seedState.fieldReports, parsed.state.fieldReports),
      evidence: mergeSeedEntities(seedState.evidence, parsed.state.evidence),
      verifications: mergeSeedEntities(seedState.verifications, parsed.state.verifications),
      invoices: mergeSeedEntities(seedState.invoices, parsed.state.invoices),
      paymentRequests: mergeSeedEntities(seedState.paymentRequests, parsed.state.paymentRequests),
      reminders: mergeSeedEntities(seedState.reminders, parsed.state.reminders),
      escalations: mergeSeedEntities(seedState.escalations, parsed.state.escalations),
      objectives: mergeSeedEntities(seedState.objectives, (parsed.state as any).objectives),
      workModifications: mergeSeedEntities(seedState.workModifications, (parsed.state as any).workModifications),
    }
    return { state, role: parsed.role ?? 'owner' }
  } catch {
    return { state: seedState, role: 'owner' }
  }
}

interface AppContextValue {
  state: AppState
  role: OrgRole
  dispatch: (event: Event) => void
  toast: (message: string, tone?: Toast['tone']) => void
  toasts: Toast[]
  dismissToast: (id: string) => void
  resetDemo: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const initial = useRef(loadPersisted())
  const [state, rawDispatch] = useReducer(reducer, initial.current.state)
  const [role, setRole] = useState<OrgRole>(initial.current.role)
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback((message: string, tone: Toast['tone'] = 'default') => {
    const id = uid('toast')
    setToasts((current) => [...current.slice(-2), { id, message, tone }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, 3800)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const dispatch = useCallback((event: Event) => {
    if (event.type === 'role') {
      setRole(event.role)
      return
    }
    if (event.type === 'reset') {
      setRole('owner')
    }
    rawDispatch(event)
  }, [])

  const resetDemo = useCallback(() => {
    setRole('owner')
    rawDispatch({ type: 'reset' })
  }, [])

  useEffect(() => {
    const persisted: Persisted = { state, role }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
    } catch {
      /* storage may be unavailable; the demo keeps working in memory */
    }
  }, [state, role])

  useEffect(() => {
    document.documentElement.lang = state.lang
  }, [state.lang])

  const value = useMemo<AppContextValue>(
    () => ({ state, role, dispatch, toast, toasts, dismissToast, resetDemo }),
    [state, role, dispatch, toast, toasts, dismissToast, resetDemo],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppStateProvider')
  return context
}

/* ── Derived selectors ─────────────────────────────────────────────── */

export function useOrgProjects() {
  const { state } = useApp()
  return useMemo(
    () => state.projects.filter((p) => p.organizationId === state.organizationId),
    [state.projects, state.organizationId],
  )
}

export function useOrgUsers() {
  const { state } = useApp()
  return useMemo(
    () => state.users.filter((u) => u.organizationId === state.organizationId),
    [state.users, state.organizationId],
  )
}

export function useOrgClients() {
  const { state } = useApp()
  return useMemo(
    () => state.clients.filter((c) => c.organizationId === state.organizationId),
    [state.clients, state.organizationId],
  )
}

export function useOrgMandates() {
  const { state } = useApp()
  return useMemo(
    () => state.mandates.filter((m) => m.organizationId === state.organizationId),
    [state.mandates, state.organizationId],
  )
}

export function mandatesForProject(state: AppState, projectId: string) {
  return state.mandates.filter((m) => m.organizationId === state.organizationId && m.projectIds.includes(projectId))
}

export function pendingApprovals(state: AppState): ApprovalItem[] {
  const documentItems: ApprovalItem[] = state.documents
    .filter((d) => d.organizationId === state.organizationId && d.status === 'in-review')
    .map((d) => ({
      id: `ap-doc-${d.id}`,
      kind: 'document' as const,
      refId: d.id,
      projectId: d.projectId,
      title: d.title,
      requestedBy: d.ownerId,
      dueDate: d.updatedAt,
      context: d.description,
      step: l('Technical review', 'Revue technique'),
    }))
  const decisionItems: ApprovalItem[] = state.decisions
    .filter(
      (d) =>
        d.status === 'pending' &&
        state.projects.some((p) => p.id === d.projectId && p.organizationId === state.organizationId),
    )
    .map((d) => ({
      id: `ap-dec-${d.id}`,
      kind: 'decision' as const,
      refId: d.id,
      projectId: d.projectId,
      title: d.title,
      requestedBy: d.requestedBy,
      dueDate: d.dueDate,
      context: d.context,
      step: l('Executive approval', 'Approbation exécutive'),
    }))
  return [...decisionItems, ...documentItems]
}

export function derivedAlerts(state: AppState, projectId?: string): DerivedAlert[] {
  const today = new Date().toISOString().slice(0, 10)
  const alerts: DerivedAlert[] = []
  const scope = projectId
    ? [projectId]
    : state.projects.filter((p) => p.organizationId === state.organizationId).map((p) => p.id)

  for (const action of state.actions) {
    if (!scope.includes(action.projectId)) continue
    if (action.status !== 'done' && action.dueDate < today) {
      alerts.push({
        id: `alert-action-${action.id}`,
        projectId: action.projectId,
        severity: action.priority === 'critical' ? 'critical' : 'high',
        title: l('Overdue action', 'Action en retard'),
        detail: action.title,
        sourceType: 'action',
        sourceId: action.id,
      })
    }
  }

  for (const task of state.tasks) {
    if (!scope.includes(task.projectId)) continue
    if (task.status !== 'done' && task.dueDate < today) {
      alerts.push({
        id: `alert-task-${task.id}`,
        projectId: task.projectId,
        severity: task.priority === 'critical' ? 'critical' : 'medium',
        title: l('Task past due', 'Tâche en retard'),
        detail: task.title,
        sourceType: 'task',
        sourceId: task.id,
      })
    }
  }

  for (const risk of state.risks) {
    if (!scope.includes(risk.projectId) || risk.status !== 'open') continue
    if (risk.impact === 'high' && risk.probability === 'high') {
      alerts.push({
        id: `alert-risk-${risk.id}`,
        projectId: risk.projectId,
        severity: 'high',
        title: l('High exposure risk', 'Risque à forte exposition'),
        detail: risk.title,
        sourceType: 'risk',
        sourceId: risk.id,
      })
    }
  }

  const order: Record<DerivedAlert['severity'], number> = { critical: 0, high: 1, medium: 2 }
  return alerts.sort((a, b) => order[a.severity] - order[b.severity])
}

export function healthLabelKey(health: string) {
  return `status.health.${health}`
}

export function priorityScore(priority: Priority): number {
  return { critical: 3, high: 2, medium: 1, low: 0 }[priority]
}

export function projectHealthCounts(state: AppState) {
  const projects = state.projects.filter((p) => p.organizationId === state.organizationId)
  return {
    total: projects.length,
    onTrack: projects.filter((p) => p.health === 'on-track').length,
    attention: projects.filter((p) => p.health === 'attention').length,
    atRisk: projects.filter((p) => p.health === 'at-risk').length,
    demonstration: projects.filter((p) => projectOf(state, p.id)?.demonstration).length,
  }
}

/* ── V2 selectors ─────────────────────────────────────────────────────────── */

export function useOrgParticipants() {
  const { state } = useApp()
  return useMemo(
    () => state.participants.filter((p) => p.organizationId === state.organizationId),
    [state.participants, state.organizationId],
  )
}

export function activeParticipant(state: AppState) {
  return state.participants.find((p) => p.id === state.participantId) ?? state.participants[0]
}

export function projectFieldReports(state: AppState, projectId?: string) {
  return state.fieldReports.filter((r) => r.organizationId === state.organizationId && (!projectId || r.projectId === projectId))
}

export function projectPaymentRequests(state: AppState, projectId?: string) {
  return state.paymentRequests.filter((p) => p.organizationId === state.organizationId && (!projectId || p.projectId === projectId))
}

export function verifiedTargets(state: AppState) {
  return new Set(state.verifications.filter((v) => v.outcome === 'passed').map((v) => `${v.targetType}:${v.targetId}`))
}

export function pendingPaymentApprovals(state: AppState): ApprovalItem[] {
  return state.paymentRequests
    .filter((p) => p.organizationId === state.organizationId && ['submitted', 'in-review', 'missing-info'].includes(p.status))
    .map((p) => ({
      id: `ap-pr-${p.id}`, kind: 'paymentRequest' as const, refId: p.id, projectId: p.projectId,
      title: p.title, requestedBy: p.requesterId, dueDate: p.dueDate,
      context: l('Illustrative payment request. No money transfer is executed in this prototype.', 'Demande de paiement illustrative. Aucun transfert n’est exécuté dans ce prototype.'),
      step: l('Financial review', 'Revue financière'),
    }))
}

export function pendingVerifications(state: AppState): ApprovalItem[] {
  const passed = verifiedTargets(state)
  return state.fieldReports
    .filter((r) => r.organizationId === state.organizationId && r.status !== 'rejected')
    .flatMap((r) => r.observations)
    .filter((o) => o.workStatus === 'incomplete' && !passed.has(`observation:${o.id}`))
    .map((o) => ({
      id: `ap-ver-${o.id}`, kind: 'verification' as const, refId: o.id,
      projectId: state.fieldReports.find((r) => r.observations.some((x) => x.id === o.id))?.projectId ?? '',
      title: o.title, requestedBy: o.responsibleId ?? state.participantId,
      dueDate: o.dueDate ?? new Date().toISOString().slice(0, 10),
      context: o.detail, step: l('Field verification', 'Vérification terrain'),
    }))
}

/* ── V3 selectors ── */
export function projectObjectives(state: AppState, projectId?: string) {
  return state.objectives.filter((o) => o.organizationId === state.organizationId && (!projectId || o.projectId === projectId))
}

export function projectModifications(state: AppState, projectId?: string) {
  return state.workModifications.filter((m) => m.organizationId === state.organizationId && (!projectId || m.projectId === projectId))
}

export function pendingModificationApprovals(state: AppState): ApprovalItem[] {
  return state.workModifications
    .filter((m) => m.organizationId === state.organizationId && (m.status === 'requested' || m.status === 'under-review'))
    .map((m) => ({
      id: `ap-mod-${m.id}`, kind: 'modification' as const, refId: m.id, projectId: m.projectId,
      title: m.title, requestedBy: m.requesterId, dueDate: m.deadline,
      context: m.reason,
      step: l('Modification review', 'Revue de modification'),
    }))
}

export function objectiveStats(state: AppState, projectId?: string) {
  const list = projectObjectives(state, projectId)
  return {
    total: list.length,
    notStarted: list.filter((o) => o.status === 'not-started').length,
    inProgress: list.filter((o) => o.status === 'in-progress').length,
    completed: list.filter((o) => o.status === 'completed').length,
    delayed: list.filter((o) => o.status === 'delayed').length,
    avgProgress: list.length ? Math.round(list.reduce((s, o) => s + o.progress, 0) / list.length) : 0,
    overdue: list.filter((o) => o.status !== 'completed' && o.targetDate < new Date().toISOString().slice(0, 10)).length,
  }
}


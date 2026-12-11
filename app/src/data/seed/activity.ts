import { l } from '../types'
import type { AIHistoryEntry, AuditEvent, Notification, Settings } from '../types'

export const notifications: Notification[] = [
  {
    id: 'n1', type: 'approval', title: l('3 items are awaiting your approval', '3 éléments attendent votre approbation'),
    projectId: 'p-yasmina', at: '2026-12-09T08:40:00Z', read: false, href: '/approvals',
  },
  {
    id: 'n2', type: 'overdue', title: l('Hotel structural review is overdue', 'La revue structure de l’hôtel est en retard'),
    projectId: 'p-yasmina', at: '2026-12-09T08:15:00Z', read: false, href: '/projects/p-yasmina?tab=registers',
  },
  {
    id: 'n3', type: 'document', title: l('BPE Validation Record — Block B requires review', 'Le dossier de validation BPE — Bloc B nécessite une revue'),
    projectId: 'p-yasmina', at: '2026-12-09T08:12:00Z', read: false, href: '/documents',
  },
  {
    id: 'n4', type: 'automation', title: l('Document intake triage: 1 confirmation needed', 'Tri documentaire : 1 confirmation requise'),
    projectId: 'p-yasmina', at: '2026-12-09T08:12:00Z', read: false, href: '/automation',
  },
  {
    id: 'n5', type: 'milestone', title: l('Hotel topping-out milestone is approaching', 'Le jalon d’achèvement de la structure hôtel approche'),
    projectId: 'p-yasmina', at: '2026-12-09T07:00:00Z', read: true, href: '/projects/p-yasmina?tab=planning',
  },
  {
    id: 'n6', type: 'ai', title: l('Weekly portfolio summary is ready for review', 'La synthèse hebdomadaire du portefeuille est prête pour revue'),
    at: '2026-12-08T18:00:00Z', read: true, href: '/ai',
  },
  {
    id: 'n7', type: 'document', title: l('New document: Site Progress Report — Week 49', 'Nouveau document : Rapport d’avancement — Semaine 49'),
    projectId: 'p-yasmina', at: '2026-12-09T09:02:00Z', read: false, href: '/documents',
  },
]

export const audit: AuditEvent[] = [
  {
    id: 'ae1', organizationId: 'org-synapse', actorId: 'u-salma', action: 'document.review.requested',
    targetType: 'document', targetId: 'd-y9', targetLabel: l('BPE Validation Record — Block B', 'Dossier de validation BPE — Bloc B'),
    at: '2026-12-09T08:22:00Z', origin: 'human',
  },
  {
    id: 'ae2', organizationId: 'org-synapse', actorId: 'system', action: 'automation.run.awaiting_approval',
    targetType: 'automation', targetId: 'aut-doc', targetLabel: l('Document intake triage', 'Tri de réception documentaire'),
    at: '2026-12-09T08:12:00Z', origin: 'automation',
  },
  {
    id: 'ae3', organizationId: 'org-synapse', actorId: 'u-leila', action: 'document.version.uploaded',
    targetType: 'document', targetId: 'd-y2', targetLabel: l('Villa Type A — Architectural Package', 'Villa Type A — Dossier architectural'),
    at: '2026-12-08T16:40:00Z', origin: 'human',
  },
  {
    id: 'ae4', organizationId: 'org-synapse', actorId: 'u-youssef', action: 'decision.approved',
    targetType: 'decision', targetId: 'dec-b1', targetLabel: l('Accept Block A handover', 'Accepter la livraison du bloc A'),
    at: '2026-11-30T11:05:00Z', origin: 'human',
  },
  {
    id: 'ae5', organizationId: 'org-synapse', actorId: 'u-nadia', action: 'member.role.updated',
    targetType: 'user', targetId: 'u-omar', targetLabel: l('Omar Tazi', 'Omar Tazi'),
    at: '2026-12-07T09:30:00Z', origin: 'human',
  },
  {
    id: 'ae6', organizationId: 'org-synapse', actorId: 'system', action: 'ai.suggestion.dismissed',
    targetType: 'ai', targetId: 'ai-2026-12-08', targetLabel: l('Weekly portfolio summary', 'Synthèse hebdomadaire du portefeuille'),
    at: '2026-12-08T18:20:00Z', origin: 'ai',
  },
  {
    id: 'ae7', organizationId: 'org-synapse', actorId: 'u-karim', action: 'financial.record.viewed',
    targetType: 'financial', targetId: 'f-y2', targetLabel: l('Villa construction', 'Construction des villas'),
    at: '2026-12-08T11:20:00Z', origin: 'human',
  },
  {
    id: 'ae8', organizationId: 'org-synapse', actorId: 'u-salma', action: 'task.status.updated',
    targetType: 'task', targetId: 't-y8', targetLabel: l('Close out permit conditions', 'Clôturer les conditions du permis'),
    at: '2026-11-28T15:10:00Z', origin: 'human',
  },
  {
    id: 'ae9', organizationId: 'org-synapse', actorId: 'u-youssef', action: 'project.updated',
    targetType: 'project', targetId: 'p-yasmina', targetLabel: l('Yasmina Garden', 'Yasmina Garden'),
    at: '2026-12-04T10:00:00Z', origin: 'human',
  },
  {
    id: 'ae10', organizationId: 'org-synapse', actorId: 'u-karim', action: 'export.generated',
    targetType: 'report', targetId: 'rep-finance', targetLabel: l('Financial coordination report', 'Rapport de coordination financière'),
    at: '2026-12-02T17:45:00Z', origin: 'human',
  },
]

export const aiHistory: AIHistoryEntry[] = [
  { id: 'aih-1', projectId: 'p-yasmina', task: 'summary', at: '2026-12-08T18:00:00Z', accepted: 1, dismissed: 1 },
  { id: 'aih-2', projectId: 'p-yasmina', task: 'risks', at: '2026-12-05T10:10:00Z', accepted: 1, dismissed: 0 },
]

export const settings: Settings = {
  notificationsEmail: true,
  notificationsApprovals: true,
  notificationsWeekly: false,
  notificationsFieldReports: true,
  notificationsVerifications: true,
  notificationsPayments: true,
  notificationsReminders: false,
  notificationsEscalations: false,
  notificationsObjectives: true,
  notificationsModifications: true,
  weekStart: 'monday',
}

import { l } from '../types'
import type {
  Department, Participant, OrgMembership, ProjectMembership, SiteVisit, FieldReport,
  Evidence, Verification, Invoice, PaymentRequest, Reminder, Escalation, Automation, Notification,
} from '../types'

/**
 * ILLUSTRATIVE V2 DEMONSTRATION DATA — ALL RECORDS ARE FICTIONAL.
 * No payment, file, identity or external integration exists. Photos are placeholders:
 * only a file name and caption are stored. Nothing here is a confirmed Synapse fact.
 */

export const departments: Department[] = [
  { id: 'dep-site', organizationId: 'org-synapse', name: l('Site Operations', 'Opérations terrain'), focus: l('Site visits, daily reports and field verification', 'Visites de chantier, rapports quotidiens et vérification terrain'), headId: 'u-youssef', participantIds: ['pa-agent', 'pa-staff', 'pa-director'] },
  { id: 'dep-tech', organizationId: 'org-synapse', name: l('Technical & Design', 'Technique & conception'), focus: l('Design packages, structural review and technical validation', 'Dossiers de conception, revue structurée et validation technique'), headId: 'u-leila', participantIds: ['pa-architect', 'pa-engineer', 'pa-consultant'] },
  { id: 'dep-finance', organizationId: 'org-synapse', name: l('Financial Coordination', 'Coordination financière'), focus: l('Invoices, payment requests and follow-up', 'Factures, demandes de paiement et suivi'), headId: 'u-karim', participantIds: ['pa-finance', 'pa-bank'] },
  { id: 'dep-governance', organizationId: 'org-synapse', name: l('Client & Governance', 'Client & gouvernance'), focus: l('Mandate objectives, approvals and executive oversight', 'Objectifs de mandat, approbations et supervision exécutive'), headId: 'u-nadia', participantIds: ['pa-client', 'pa-exec', 'pa-contractor', 'pa-sub', 'pa-supplier'] },
]

export const participants: Participant[] = [
  { id: 'pa-agent', organizationId: 'org-synapse', name: 'Amine Bouchaib', type: 'fieldAgent', company: 'Synapse Advisory', role: l('Field agent', 'Agent de terrain'), email: 'amine.bouchaib@synapse-advisory.ma', projectIds: ['p-yasmina'], departmentId: 'dep-site', userId: 'u-amine', tone: '#fb923c' },
  { id: 'pa-staff', organizationId: 'org-synapse', name: 'Salma Ait Idir', type: 'synapseStaff', company: 'Synapse Advisory', role: l('Project administrator', 'Administratrice projet'), email: 'salma.aitidir@synapse-advisory.ma', projectIds: ['p-yasmina'], departmentId: 'dep-site', userId: 'u-salma', tone: '#f472b6' },
  { id: 'pa-director', organizationId: 'org-synapse', name: 'Youssef Benali', type: 'synapseStaff', company: 'Synapse Advisory', role: l('Project director', 'Directeur de projet'), email: 'youssef.benali@synapse-advisory.ma', projectIds: ['p-yasmina'], departmentId: 'dep-site', userId: 'u-youssef', tone: '#3b82f6' },
  { id: 'pa-finance', organizationId: 'org-synapse', name: 'Karim Haddad', type: 'synapseStaff', company: 'Synapse Advisory', role: l('Finance coordinator', 'Coordinateur financier'), email: 'karim.haddad@synapse-advisory.ma', projectIds: ['p-yasmina'], departmentId: 'dep-finance', userId: 'u-karim', tone: '#34d399' },
  { id: 'pa-bank', organizationId: 'org-synapse', name: 'Salma Bensaid', type: 'client', company: 'Banque de Financement Régional', role: l('Financing coordinator', 'Coordinateur financement'), email: 'salma.bensaid@example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-finance', stakeholderId: 's-bank', tone: '#60a5fa' },
  { id: 'pa-client', organizationId: 'org-synapse', name: 'Khalid Berrada', type: 'client', company: 'Yasmina Garden Development', role: l('Client representative', 'Représentant client'), email: 'khalid.berrada@example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-governance', stakeholderId: 's-yasmina-client', tone: '#22d3ee' },
  { id: 'pa-contractor', organizationId: 'org-synapse', name: 'Marc Delacroix', type: 'contractor', company: 'Sotravo Construction', role: l('Main contractor director', 'Directeur entreprise principale'), email: 'marc.delacroix@example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-governance', stakeholderId: 's-contractor', tone: '#a78bfa' },
  { id: 'pa-sub', organizationId: 'org-synapse', name: 'Sotravo Façades', type: 'subcontractor', company: 'Sotravo Construction', role: l('Façade subcontractor', 'Sous-traitant façade'), email: 'facades@sotravo.example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-governance', tone: '#818cf8' },
  { id: 'pa-architect', organizationId: 'org-synapse', name: 'Yasmine El Fassi', type: 'architect', company: 'Atelier Meridien Architecture', role: l('Lead architect', 'Architecte principale'), email: 'yasmine.elfassi@example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-tech', stakeholderId: 's-architect', tone: '#f472b6' },
  { id: 'pa-engineer', organizationId: 'org-synapse', name: 'Hassan Ouazzani', type: 'engineer', company: 'BET Structura Ingénierie', role: l('Structural engineer', 'Ingénieur structure'), email: 'hassan.ouazzani@example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-tech', stakeholderId: 's-engineering', tone: '#94a3b8' },
  { id: 'pa-consultant', organizationId: 'org-synapse', name: 'Nadia Chraibi', type: 'consultant', company: 'Heritage & Planning Advisory', role: l('Heritage consultant', 'Consultante patrimoine'), email: 'nadia.chraibi@example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-tech', tone: '#fbbf24' },
  { id: 'pa-supplier', organizationId: 'org-synapse', name: 'GreenScape Leisure', type: 'supplier', company: 'GreenScape Leisure', role: l('Landscape supplier', 'Fournisseur paysagiste'), email: 'contact@greenscape.example.ma', projectIds: ['p-yasmina'], departmentId: 'dep-governance', stakeholderId: 's-landscape', tone: '#34d399' },
  { id: 'pa-exec', organizationId: 'org-synapse', name: 'Nadia El Amrani', type: 'owner', company: 'Synapse Advisory', role: l('Organization owner / CEO', 'Propriétaire / Directrice générale'), email: 'nadia.elamrani@synapse-advisory.ma', projectIds: ['p-yasmina', 'p-atlas-ridge', 'p-medina', 'p-anfa'], departmentId: 'dep-governance', userId: 'u-nadia', tone: '#22d3ee' },
]

export const orgMemberships: OrgMembership[] = [
  { id: 'om-1', organizationId: 'org-synapse', userId: 'u-nadia', participantType: 'owner', status: 'active', joinedAt: '2024-01-10', invitedBy: 'u-nadia', scope: l('Organization-wide oversight', 'Supervision de l’organisation') },
  { id: 'om-2', organizationId: 'org-synapse', userId: 'u-youssef', participantType: 'synapseStaff', status: 'active', joinedAt: '2024-09-01', invitedBy: 'u-nadia', scope: l('Project portfolio and site operations', 'Portefeuille projets et opérations terrain') },
  { id: 'om-3', organizationId: 'org-synapse', userId: 'u-salma', participantType: 'synapseStaff', status: 'active', joinedAt: '2024-09-15', invitedBy: 'u-youssef', scope: l('Project administration and verification', 'Administration projet et vérification') },
  { id: 'om-4', organizationId: 'org-synapse', userId: 'u-karim', participantType: 'synapseStaff', status: 'active', joinedAt: '2025-01-10', invitedBy: 'u-nadia', scope: l('Financial coordination', 'Coordination financière') },
  { id: 'om-5', organizationId: 'org-synapse', userId: 'u-amine', participantType: 'fieldAgent', status: 'active', joinedAt: '2025-03-04', invitedBy: 'u-youssef', scope: l('Site visits and daily reporting', 'Visites de chantier et rapports quotidiens') },
  { id: 'om-6', organizationId: 'org-synapse', userId: 'u-leila', participantType: 'synapseStaff', status: 'active', joinedAt: '2024-10-01', invitedBy: 'u-nadia', scope: l('Technical review', 'Revue technique') },
]

export const projectMemberships: ProjectMembership[] = [
  { id: 'pm-1', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-agent', role: l('Field agent', 'Agent de terrain'), scope: l('Site visits and daily reports — villa lots and hotel', 'Visites et rapports quotidiens — lots villa et hôtel'), status: 'active' },
  { id: 'pm-2', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-staff', role: l('Project administrator', 'Administratrice projet'), scope: l('Registers and verification', 'Registres et vérification'), status: 'active' },
  { id: 'pm-3', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-contractor', role: l('Main contractor', 'Entreprise principale'), scope: l('Execution works and evidence submission', 'Travaux et transmission de preuves'), status: 'active' },
  { id: 'pm-4', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-sub', role: l('Façade subcontractor', 'Sous-traitant façade'), scope: l('Façade packages', 'Lots façade'), status: 'active' },
  { id: 'pm-5', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-engineer', role: l('Structural engineer', 'Ingénieur structure'), scope: l('Structural calculations', 'Calculs de structure'), status: 'active' },
  { id: 'pm-6', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-client', role: l('Client representative', 'Représentant client'), scope: l('Authorized progress and decisions', 'Avancement et décisions autorisées'), status: 'active' },
  { id: 'pm-7', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-finance', role: l('Finance coordinator', 'Coordinateur financier'), scope: l('Payment requests and invoices', 'Demandes de paiement et factures'), status: 'active' },
  { id: 'pm-8', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-supplier', role: l('Supplier', 'Fournisseur'), scope: l('Landscape delivery requests', 'Demandes de livraison paysagère'), status: 'active' },
]

export const siteVisits: SiteVisit[] = [
  { id: 'sv-1', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-agent', date: '2026-12-08', location: l('Villa lots 1–4', 'Lots villa 1–4'), purpose: l('Foundation and façade progress check', 'Contrôle des fondations et de la façade'), status: 'completed', reportId: 'fr-1' },
  { id: 'sv-2', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-agent', date: '2026-12-09', location: l('Hotel structure', 'Structure hôtel'), purpose: l('Structural works and safety observations', 'Travaux de structure et observations de sécurité'), status: 'completed', reportId: 'fr-2' },
  { id: 'sv-3', organizationId: 'org-synapse', projectId: 'p-yasmina', participantId: 'pa-agent', date: '2026-12-10', location: l('Commercial centre frontage', 'Frontage du centre commercial'), purpose: l('Verify previously incomplete façade work', 'Vérifier les travaux de façade précédemment incomplets'), status: 'in-progress' },
]

export const fieldReports: FieldReport[] = [
  {
    id: 'fr-1', organizationId: 'org-synapse', projectId: 'p-yasmina', visitId: 'sv-1',
    title: l('Daily site report — Villa lots 1–4', 'Rapport terrain quotidien — Lots villa 1–4'),
    reportDate: '2026-12-08', submittedBy: 'pa-agent', status: 'ai-analysed',
    summary: l('Foundations poured on lots 1–4. Façade cladding remains incomplete on block B; structural note still outstanding.', 'Fondations coulées sur les lots 1–4. Le bardage de façade reste inachevé au bloc B ; la note structurée est toujours en attente.'),
    aiSummary: l('4 observations: 1 complete, 1 unfinished, 1 delay and 1 commitment. Highest priority: cladding interface and structural note.', '4 observations : 1 terminée, 1 inachevée, 1 retard et 1 engagement. Priorité : interface bardage et note structurée.'),
    observations: [
      { id: 'obs-1', reportId: 'fr-1', type: 'work-completed', title: l('Villa foundations poured — lots 1–4', 'Fondations villa coulées — lots 1–4'), detail: l('Concrete pour completed and curing. Photographic evidence attached.', 'Coulage terminé et en cure. Preuve photographique jointe.'), workStatus: 'complete', responsibleId: 'pa-contractor', responsibleLabel: l('Sotravo Construction', 'Sotravo Construction'), evidenceIds: ['ev-1'], followUpIds: [], createdAt: '2026-12-08T09:20:00Z' },
      { id: 'obs-2', reportId: 'fr-1', type: 'unfinished-work', title: l('Façade cladding incomplete — block B', 'Bardage inachevé — bloc B'), detail: l('Cladding stopped at level 2; interface details not yet confirmed.', 'Bardage arrêté au niveau 2 ; détails d’interface non confirmés.'), workStatus: 'incomplete', responsibleId: 'pa-sub', responsibleLabel: l('Sotravo Façades', 'Sotravo Façades'), dueDate: '2026-12-12', evidenceIds: ['ev-2'], followUpIds: ['a-y1'], createdAt: '2026-12-08T10:05:00Z' },
      { id: 'obs-3', reportId: 'fr-1', type: 'delay', title: l('Structural calculation note outstanding', 'Note de calcul structure en attente'), detail: l('Roof load case still missing; technical review blocked.', 'Cas de charge toiture toujours manquant ; revue technique bloquée.'), workStatus: 'not-applicable', responsibleId: 'pa-engineer', responsibleLabel: l('BET Structura Ingénierie', 'BET Structura Ingénierie'), dueDate: '2026-12-10', evidenceIds: [], followUpIds: ['a-y1'], createdAt: '2026-12-08T10:40:00Z' },
      { id: 'obs-4', reportId: 'fr-1', type: 'commitment', title: l('Contractor committed to site fencing by 10 Dec', 'Engagement de clôture du chantier avant le 10 déc.'), detail: l('Main contractor confirmed temporary fencing and signage.', 'L’entreprise principale a confirmé la clôture et la signalétique temporaires.'), workStatus: 'not-applicable', responsibleId: 'pa-contractor', responsibleLabel: l('Sotravo Construction', 'Sotravo Construction'), dueDate: '2026-12-10', evidenceIds: [], followUpIds: [], createdAt: '2026-12-08T11:15:00Z' },
    ],
  },
  {
    id: 'fr-2', organizationId: 'org-synapse', projectId: 'p-yasmina', visitId: 'sv-2',
    title: l('Daily site report — Hotel structure', 'Rapport terrain quotidien — Structure hôtel'),
    reportDate: '2026-12-09', submittedBy: 'pa-agent', status: 'submitted',
    summary: l('Hotel cores advanced to level 3. Missing edge protection noted; formwork review requested.', 'Les noyaux de l’hôtel ont atteint le niveau 3. Protection de bord manquante signalée ; revue du coffrage demandée.'),
    observations: [
      { id: 'obs-5', reportId: 'fr-2', type: 'work-completed', title: l('Hotel cores reached level 3', 'Noyaux hôtel au niveau 3'), detail: l('Two cores poured to level 3; survey check passed.', 'Deux noyaux coulés au niveau 3 ; contrôle topographique validé.'), workStatus: 'complete', responsibleId: 'pa-contractor', evidenceIds: [], followUpIds: [], createdAt: '2026-12-09T08:30:00Z' },
      { id: 'obs-6', reportId: 'fr-2', type: 'problem', title: l('Missing edge protection on level 3', 'Protection de bord absente au niveau 3'), detail: l('Temporary guardrail missing on the east slab edge. Immediate action requested.', 'Garde-corps temporaire absent sur le bord est de la dalle. Action immédiate demandée.'), workStatus: 'incomplete', responsibleId: 'pa-contractor', responsibleLabel: l('Sotravo Construction', 'Sotravo Construction'), dueDate: '2026-12-09', evidenceIds: ['ev-3'], followUpIds: [], createdAt: '2026-12-09T09:10:00Z' },
      { id: 'obs-7', reportId: 'fr-2', type: 'follow-up', title: l('Verify formwork alignment before next pour', 'Vérifier l’alignement du coffrage avant le prochain coulage'), detail: l('Field agent to confirm alignment after corrective works.', 'L’agent terrain doit confirmer l’alignement après les corrections.'), workStatus: 'incomplete', responsibleId: 'pa-agent', dueDate: '2026-12-11', evidenceIds: [], followUpIds: [], createdAt: '2026-12-09T09:35:00Z' },
    ],
  },
]

export const evidence: Evidence[] = [
  { id: 'ev-1', organizationId: 'org-synapse', projectId: 'p-yasmina', reportId: 'fr-1', observationId: 'obs-1', title: l('Foundation pour — lot 2', 'Coulage fondations — lot 2'), fileName: 'YG-foundations-lot2.jpg', kind: 'photo', capturedAt: '2026-12-08T09:18:00Z', submittedBy: 'pa-agent', note: l('Simulated photo placeholder — no image file is stored.', 'Placeholder de photo simulée — aucun fichier image n’est stocké.'), verified: true, simulated: true },
  { id: 'ev-2', organizationId: 'org-synapse', projectId: 'p-yasmina', reportId: 'fr-1', observationId: 'obs-2', title: l('Façade cladding — block B level 2', 'Bardage — bloc B niveau 2'), fileName: 'YG-facade-blockB.jpg', kind: 'photo', capturedAt: '2026-12-08T10:02:00Z', submittedBy: 'pa-agent', note: l('Simulated photo placeholder — no image file is stored.', 'Placeholder de photo simulée — aucun fichier image n’est stocké.'), verified: false, simulated: true },
  { id: 'ev-3', organizationId: 'org-synapse', projectId: 'p-yasmina', reportId: 'fr-2', observationId: 'obs-6', title: l('East slab edge — missing guardrail', 'Bord de dalle est — garde-corps absent'), fileName: 'YG-hotel-edge.jpg', kind: 'photo', capturedAt: '2026-12-09T09:08:00Z', submittedBy: 'pa-agent', note: l('Simulated photo placeholder — no image file is stored.', 'Placeholder de photo simulée — aucun fichier image n’est stocké.'), verified: false, simulated: true },
]

export const verifications: Verification[] = [
  { id: 'ver-1', organizationId: 'org-synapse', projectId: 'p-yasmina', targetType: 'action', targetId: 'a-y5', verifierId: 'u-salma', outcome: 'passed', at: '2026-12-07T14:20:00Z', note: l('Archive confirmed by project administrator.', 'Archivage confirmé par l’administratrice projet.'), evidenceId: 'ev-1' },
  { id: 'ver-2', organizationId: 'org-synapse', projectId: 'p-yasmina', targetType: 'observation', targetId: 'obs-2', verifierId: 'pa-agent', outcome: 'failed', at: '2026-12-09T11:00:00Z', note: l('Cladding still incomplete on level 2 — follow-up required.', 'Bardage toujours inachevé au niveau 2 — suivi requis.'), evidenceId: 'ev-2' },
]

export const invoices: Invoice[] = [
  { id: 'inv-1', organizationId: 'org-synapse', projectId: 'p-yasmina', number: 'INV-STV-2026-118', vendorId: 'pa-contractor', vendor: 'Sotravo Construction', amount: 4200000, currency: 'MAD', invoiceDate: '2026-12-01', dueDate: '2026-12-18', documentIds: ['d-y6'], note: l('Villa works — partial billing against committed line.', 'Travaux villa — facturation partielle sur ligne engagée.') },
  { id: 'inv-2', organizationId: 'org-synapse', projectId: 'p-yasmina', number: 'INV-BSI-2026-044', vendorId: 'pa-engineer', vendor: 'BET Structura Ingénierie', amount: 320000, currency: 'MAD', invoiceDate: '2026-12-03', dueDate: '2026-12-15', documentIds: ['d-y3'], note: l('Structural review services.', 'Prestations de revue structurée.') },
  { id: 'inv-3', organizationId: 'org-synapse', projectId: 'p-yasmina', number: 'INV-GSL-2026-009', vendorId: 'pa-supplier', vendor: 'GreenScape Leisure', amount: 650000, currency: 'MAD', invoiceDate: '2026-12-05', dueDate: '2026-12-21', documentIds: ['d-y7'], note: l('Landscape concept and irrigation design.', 'Concept paysager et étude d’irrigation.') },
]

export const paymentRequests: PaymentRequest[] = [
  { id: 'pr-1', organizationId: 'org-synapse', projectId: 'p-yasmina', title: l('Q4 contractor invoice — villa works', 'Facture entreprise T4 — travaux villa'), amount: 4200000, currency: 'MAD', requesterId: 'pa-contractor', invoiceId: 'inv-1', dueDate: '2026-12-18', status: 'in-review', supportingDocIds: ['d-y6'], missingDocs: [], submittedAt: '2026-12-04T10:00:00Z', reminderCount: 0 },
  { id: 'pr-2', organizationId: 'org-synapse', projectId: 'p-yasmina', title: l('Structural consultancy invoice', 'Facture mission ingénierie structure'), amount: 320000, currency: 'MAD', requesterId: 'pa-engineer', invoiceId: 'inv-2', dueDate: '2026-12-15', status: 'missing-info', supportingDocIds: ['d-y3'], missingDocs: [l('Signed invoice scan', 'Facture signée scannée'), l('Bank detail form', 'Formulaire de coordonnées bancaires')], submittedAt: '2026-12-05T09:00:00Z', reviewedBy: 'u-karim', reviewedAt: '2026-12-06T11:00:00Z', reviewNote: 'Supporting documents incomplete', reminderCount: 1 },
  { id: 'pr-3', organizationId: 'org-synapse', projectId: 'p-yasmina', title: l('Permit fee reimbursement', 'Remboursement des frais de permis'), amount: 180000, currency: 'MAD', requesterId: 'pa-staff', dueDate: '2026-12-12', status: 'approved', supportingDocIds: ['d-y4'], missingDocs: [], submittedAt: '2026-11-29T14:00:00Z', reviewedBy: 'u-karim', reviewedAt: '2026-12-02T09:30:00Z', reviewNote: 'Approved for administrative record only — no payment executed', paymentReference: 'ADM-REF-778', reminderCount: 0 },
  { id: 'pr-4', organizationId: 'org-synapse', projectId: 'p-yasmina', title: l('Landscape supplier advance', 'Avance fournisseur paysagiste'), amount: 650000, currency: 'MAD', requesterId: 'pa-supplier', invoiceId: 'inv-3', dueDate: '2026-12-21', status: 'submitted', supportingDocIds: ['d-y7'], missingDocs: [l('Supplier bank form', 'Formulaire bancaire fournisseur')], submittedAt: '2026-12-08T08:45:00Z', reminderCount: 0 },
]

export const reminders: Reminder[] = [
  { id: 'rem-1', organizationId: 'org-synapse', projectId: 'p-yasmina', targetType: 'paymentRequest', targetId: 'pr-2', recipientId: 'pa-engineer', dueDate: '2026-12-11', channel: 'in-app', status: 'scheduled', note: l('Submit missing invoice documents before review can continue.', 'Transmettre les pièces manquantes avant de poursuivre la revue.') },
  { id: 'rem-2', organizationId: 'org-synapse', projectId: 'p-yasmina', targetType: 'action', targetId: 'a-y2', recipientId: 'pa-staff', dueDate: '2026-12-09', channel: 'in-app', status: 'sent', sentAt: '2026-12-09T07:05:00Z', note: l('Permit condition report is overdue.', 'Le rapport des conditions du permis est en retard.') },
]

export const escalations: Escalation[] = [
  { id: 'esc-1', organizationId: 'org-synapse', projectId: 'p-yasmina', targetType: 'action', targetId: 'a-y1', level: 2, reason: l('Critical structural review overdue twice', 'Revue structurée critique en retard à deux reprises'), at: '2026-12-09T08:00:00Z', actorId: 'u-salma', recipientId: 'pa-director', status: 'open' },
  { id: 'esc-2', organizationId: 'org-synapse', projectId: 'p-yasmina', targetType: 'paymentRequest', targetId: 'pr-2', level: 1, reason: l('Missing documentation blocks finance review', 'Pièces manquantes bloquant la revue financière'), at: '2026-12-08T15:30:00Z', actorId: 'u-karim', recipientId: 'pa-engineer', status: 'acknowledged' },
]

export const v2Automations: Automation[] = [
  { id: 'aut-field', name: l('Field report triage', 'Tri du rapport terrain'), purpose: l('Read a submitted site report, group observations and flag incomplete work.', 'Lire un rapport terrain, regrouper les observations et signaler les travaux inachevés.'), trigger: l('When a field report is submitted', 'Lorsqu’un rapport terrain est soumis'), inputs: [l('Field report', 'Rapport terrain'), l('Observations', 'Observations'), l('Evidence placeholders', 'Pièces jointes simulées')], status: 'active', lastRunAt: '2026-12-09T09:30:00Z', requiresApproval: false, category: l('Field operations', 'Opérations terrain') },
  { id: 'aut-verify', name: l('Verification reminder', 'Rappel de vérification'), purpose: l('Remind the field agent to verify work previously reported as incomplete.', 'Rappeler à l’agent terrain de vérifier les travaux précédemment inachevés.'), trigger: l('When incomplete work reaches its due date', 'Lorsque les travaux inachevés atteignent leur échéance'), inputs: [l('Observation', 'Observation'), l('Field agent', 'Agent terrain'), l('Due date', 'Échéance')], status: 'active', lastRunAt: '2026-12-09T10:00:00Z', requiresApproval: false, category: l('Field operations', 'Opérations terrain') },
  { id: 'aut-payment', name: l('Payment documentation watch', 'Contrôle des pièces de paiement'), purpose: l('Flag payment requests with missing supporting documents before review.', 'Signaler les demandes de paiement dont les pièces sont manquantes.'), trigger: l('When a payment request is submitted', 'Lorsqu’une demande de paiement est soumise'), inputs: [l('Payment request', 'Demande de paiement'), l('Invoice', 'Facture'), l('Required documents', 'Pièces requises')], status: 'attention', lastRunAt: '2026-12-09T08:30:00Z', requiresApproval: true, category: l('Finance', 'Finance') },
]

export const v2Notifications: Notification[] = [
  { id: 'nv-1', type: 'fieldReport', title: l('New site report: Hotel structure — 09 Dec', 'Nouveau rapport terrain : Structure hôtel — 09 déc.'), projectId: 'p-yasmina', at: '2026-12-09T09:40:00Z', read: false, href: '/field' },
  { id: 'nv-2', type: 'ai', title: l('AI analysis ready for Villa lots 1–4 report', 'Analyse IA prête pour le rapport Lots villa 1–4'), projectId: 'p-yasmina', at: '2026-12-09T10:00:00Z', read: false, href: '/ai' },
  { id: 'nv-3', type: 'verification', title: l('Verification failed: façade cladding still incomplete', 'Vérification échouée : bardage toujours inachevé'), projectId: 'p-yasmina', at: '2026-12-09T11:00:00Z', read: false, href: '/field' },
  { id: 'nv-4', type: 'payment', title: l('Payment request missing 2 supporting documents', 'Demande de paiement : 2 pièces manquantes'), projectId: 'p-yasmina', at: '2026-12-09T08:30:00Z', read: false, href: '/finance' },
]

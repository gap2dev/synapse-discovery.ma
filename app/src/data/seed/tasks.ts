import { l } from '../types'
import type { Task } from '../types'

export const tasks: Task[] = [
  // ── Yasmina Garden ─────────────────────────────────────────────
  {
    id: 't-y1', projectId: 'p-yasmina', milestoneId: 'm-y3',
    title: l('Finalise Villa Type A façade details', 'Finaliser les détails de façade — Villa Type A'),
    ownerId: 'u-leila', dueDate: '2026-12-12', priority: 'high', status: 'in-progress', progress: 65,
    category: l('Design', 'Design'),
  },
  {
    id: 't-y2', projectId: 'p-yasmina', milestoneId: 'm-y4',
    title: l('Review hotel structural calculation note', 'Revoir la note de calcul structure hôtel'),
    ownerId: 'u-leila', dueDate: '2026-12-07', priority: 'critical', status: 'blocked', progress: 20,
    category: l('Technical review', 'Revue technique'), dependsOn: 't-y1',
  },
  {
    id: 't-y3', projectId: 'p-yasmina', milestoneId: 'm-y3',
    title: l('Confirm contractor prequalification shortlist', 'Confirmer la liste courte de préqualification entrepreneurs'),
    ownerId: 'u-youssef', dueDate: '2026-12-14', priority: 'high', status: 'in-progress', progress: 40,
    category: l('Procurement', 'Achats'),
  },
  {
    id: 't-y4', projectId: 'p-yasmina', milestoneId: 'm-y3',
    title: l('Update plot schedule after Master Plan Rev. C', 'Mettre à jour le tableau des lots après le plan directeur Rév. C'),
    ownerId: 'u-sara', dueDate: '2026-12-08', priority: 'medium', status: 'todo', progress: 0,
    category: l('Document control', 'Contrôle documentaire'),
  },
  {
    id: 't-y5', projectId: 'p-yasmina', milestoneId: 'm-y4',
    title: l('Prepare funding coordination pack', 'Préparer le dossier de coordination du financement'),
    ownerId: 'u-karim', dueDate: '2026-12-17', priority: 'high', status: 'todo', progress: 10,
    category: l('Finance', 'Finance'),
  },
  {
    id: 't-y6', projectId: 'p-yasmina', milestoneId: 'm-y3',
    title: l('Validate BPE record — Block B', 'Valider le dossier BPE — Bloc B'),
    ownerId: 'u-salma', dueDate: '2026-12-11', priority: 'critical', status: 'in-progress', progress: 55,
    category: l('Validation', 'Validation'),
  },
  {
    id: 't-y7', projectId: 'p-yasmina', milestoneId: 'm-y5',
    title: l('Coordinate landscape irrigation specifications', 'Coordonner les spécifications d’irrigation paysagère'),
    ownerId: 'u-leila', dueDate: '2026-12-22', priority: 'medium', status: 'todo', progress: 0,
    category: l('Design', 'Design'),
  },
  {
    id: 't-y8', projectId: 'p-yasmina', milestoneId: 'm-y2', title: l('Close out permit conditions', 'Clôturer les conditions du permis'),
    ownerId: 'u-salma', dueDate: '2026-11-28', priority: 'medium', status: 'done', progress: 100,
    category: l('Permits', 'Permis'),
  },
  {
    id: 't-y9', projectId: 'p-yasmina', milestoneId: 'm-y3', title: l('Issue weekly site progress report', 'Diffuser le rapport d’avancement hebdomadaire'),
    ownerId: 'u-sara', dueDate: '2026-12-05', priority: 'medium', status: 'done', progress: 100,
    category: l('Reporting', 'Reporting'),
  },
  {
    id: 't-y10', projectId: 'p-yasmina', milestoneId: 'm-y4', title: l('Review hotel FF&E concept package', 'Revoir le dossier FF&E de l’hôtel'),
    ownerId: 'u-leila', dueDate: '2027-01-15', priority: 'low', status: 'todo', progress: 0,
    category: l('Design', 'Design'),
  },
  // ── Atlas Ridge ────────────────────────────────────────────────
  {
    id: 't-a1', projectId: 'p-atlas-ridge', milestoneId: 'm-a1', title: l('Review residence unit mix and areas', 'Revoir la mixité et les surfaces des résidences'),
    ownerId: 'u-omar', dueDate: '2026-12-15', priority: 'high', status: 'in-progress', progress: 45,
    category: l('Design', 'Design'),
  },
  {
    id: 't-a2', projectId: 'p-atlas-ridge', milestoneId: 'm-a3', title: l('Finalise landscape concept', 'Finaliser le concept paysager'),
    ownerId: 'u-leila', dueDate: '2026-12-19', priority: 'medium', status: 'todo', progress: 10,
    category: l('Design', 'Design'),
  },
  {
    id: 't-a3', projectId: 'p-atlas-ridge', milestoneId: 'm-a2', title: l('Submit building permit package', 'Déposer le dossier de permis de construire'),
    ownerId: 'u-sara', dueDate: '2026-12-10', priority: 'critical', status: 'in-progress', progress: 70,
    category: l('Permits', 'Permis'),
  },
  {
    id: 't-a4', projectId: 'p-atlas-ridge', milestoneId: 'm-a2', title: l('Confirm geotechnical study scope', 'Confirmer le périmètre de l’étude géotechnique'),
    ownerId: 'u-omar', dueDate: '2026-12-09', priority: 'high', status: 'todo', progress: 15,
    category: l('Technical review', 'Revue technique'),
  },
  {
    id: 't-a5', projectId: 'p-atlas-ridge', milestoneId: 'm-a4', title: l('Update sales brochure floor plans', 'Mettre à jour les plans de la brochure commerciale'),
    ownerId: 'u-sara', dueDate: '2026-12-24', priority: 'low', status: 'todo', progress: 0,
    category: l('Marketing', 'Commercial'),
  },
  // ── Medina Courtyard ───────────────────────────────────────────
  {
    id: 't-m1', projectId: 'p-medina', milestoneId: 'm-m1', title: l('Complete feasibility sensitivity analysis', 'Finaliser l’analyse de sensibilité de faisabilité'),
    ownerId: 'u-amine', dueDate: '2026-12-12', priority: 'high', status: 'in-progress', progress: 50,
    category: l('Finance', 'Finance'),
  },
  {
    id: 't-m2', projectId: 'p-medina', milestoneId: 'm-m3', title: l('Shortlist interior design studios', 'Présélectionner les studios de design intérieur'),
    ownerId: 'u-leila', dueDate: '2026-12-18', priority: 'medium', status: 'todo', progress: 20,
    category: l('Design', 'Design'),
  },
  {
    id: 't-m3', projectId: 'p-medina', milestoneId: 'm-m1', title: l('Confirm heritage authority pre-consultation', 'Confirmer la pré-consultation patrimoniale'),
    ownerId: 'u-amine', dueDate: '2026-12-08', priority: 'critical', status: 'blocked', progress: 30,
    category: l('Permits', 'Permis'),
  },
  {
    id: 't-m4', projectId: 'p-medina', milestoneId: 'm-m2', title: l('Prepare hotel operator brief', 'Préparer le brief exploitant hôtelier'),
    ownerId: 'u-youssef', dueDate: '2026-12-20', priority: 'medium', status: 'todo', progress: 0,
    category: l('Procurement', 'Achats'),
  },
  // ── Anfa Business Park ─────────────────────────────────────────
  {
    id: 't-b1', projectId: 'p-anfa', milestoneId: 'm-b2', title: l('Close punch list — Block C', 'Clôturer la liste de réserves — Bloc C'),
    ownerId: 'u-omar', dueDate: '2026-12-12', priority: 'high', status: 'in-progress', progress: 80,
    category: l('Handover', 'Livraison'),
  },
  {
    id: 't-b2', projectId: 'p-anfa', milestoneId: 'm-b3', title: l('Assemble handover dossier', 'Constituer le dossier de livraison'),
    ownerId: 'u-sara', dueDate: '2026-12-16', priority: 'medium', status: 'todo', progress: 35,
    category: l('Document control', 'Contrôle documentaire'),
  },
  {
    id: 't-b3', projectId: 'p-anfa', milestoneId: 'm-b3', title: l('Finalise 2027 service charge model', 'Finaliser le modèle de charges 2027'),
    ownerId: 'u-karim', dueDate: '2026-12-15', priority: 'medium', status: 'todo', progress: 20,
    category: l('Finance', 'Finance'),
  },
  // ── Marina District (demo tenant) ──────────────────────────────
  {
    id: 't-md1', projectId: 'p-marina', milestoneId: 'm-md1', title: l('Validate marina retail mix', 'Valider la mixité commerciale de la marina'),
    ownerId: 'u-thomas', dueDate: '2026-12-18', priority: 'medium', status: 'in-progress', progress: 30,
    category: l('Commercial', 'Commercial'),
  },
  {
    id: 't-md2', projectId: 'p-marina', milestoneId: 'm-md1', title: l('Prepare planning application', 'Préparer le dossier d’urbanisme'),
    ownerId: 'u-claire', dueDate: '2026-12-11', priority: 'high', status: 'todo', progress: 25,
    category: l('Permits', 'Permis'),
  },
  {
    id: 't-md3', projectId: 'p-marina', milestoneId: 'm-md2', title: l('Appoint structural engineer', 'Nommer le bureau d’études structure'),
    ownerId: 'u-thomas', dueDate: '2026-12-22', priority: 'medium', status: 'todo', progress: 0,
    category: l('Procurement', 'Achats'),
  },
  // ── Casa Finance Center (demo tenant) ──────────────────────────
  {
    id: 't-cf1', projectId: 'p-casa-finance', milestoneId: 'm-cf1', title: l('Resolve façade specification variance', 'Résoudre l’écart de spécification façade'),
    ownerId: 'u-thomas', dueDate: '2026-12-10', priority: 'high', status: 'in-progress', progress: 55,
    category: l('Technical review', 'Revue technique'),
  },
  {
    id: 't-cf2', projectId: 'p-casa-finance', milestoneId: 'm-cf2', title: l('Update tenant fit-out schedule', 'Mettre à jour le planning d’aménagement locataires'),
    ownerId: 'u-claire', dueDate: '2026-12-16', priority: 'medium', status: 'todo', progress: 15,
    category: l('Planning', 'Planification'),
  },
  {
    id: 't-cf3', projectId: 'p-casa-finance', milestoneId: 'm-cf1', title: l('Close elevator commissioning action', 'Clôturer l’action de mise en service des ascenseurs'),
    ownerId: 'u-thomas', dueDate: '2026-12-06', priority: 'medium', status: 'done', progress: 100,
    category: l('Handover', 'Livraison'),
  },
  // ── Kasbah Boutique Resort (demo tenant) ───────────────────────
  {
    id: 't-k1', projectId: 'p-kasbah', milestoneId: 'm-k1', title: l('Approve concept design package', 'Approuver le dossier de conception'),
    ownerId: 'u-mehdi', dueDate: '2026-12-15', priority: 'high', status: 'in-progress', progress: 60,
    category: l('Design', 'Design'),
  },
  {
    id: 't-k2', projectId: 'p-kasbah', milestoneId: 'm-k2', title: l('Confirm water supply strategy', 'Confirmer la stratégie d’approvisionnement en eau'),
    ownerId: 'u-mehdi', dueDate: '2026-12-20', priority: 'medium', status: 'todo', progress: 10,
    category: l('Technical review', 'Revue technique'),
  },
]

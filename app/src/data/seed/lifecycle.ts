import { l } from '../types'
import type { L, ProjectPhase } from '../types'

/**
 * PROPOSED LIFECYCLE MODEL — to validate with Synapse.
 * Phase order and gates are a product proposal, not a confirmed Synapse procedure.
 */
export const phaseSequence: ProjectPhase[] = [
  'intake',
  'definition',
  'planning',
  'design',
  'procurement',
  'execution',
  'handover',
  'closed',
]

export interface PhaseDetail {
  summary: L
  gate: L
  deliverables: L[]
  responsible: L
}

export const phaseDetails: Record<ProjectPhase, PhaseDetail> = {
  intake: {
    summary: l('Request captured, client identified, initial scope and constraints recorded.', 'Demande enregistrée, client identifié, périmètre initial et contraintes consignés.'),
    gate: l('Client and mandate confirmed before studies begin.', 'Client et mandat confirmés avant le démarrage des études.'),
    deliverables: [l('Engagement note', 'Note d’engagement'), l('Initial scope register', 'Registre initial du périmètre')],
    responsible: l('Synapse project director', 'Directeur de projet Synapse'),
  },
  definition: {
    summary: l('Studies and feasibility: options, constraints and success measures are framed.', 'Études et faisabilité : options, contraintes et critères de réussite cadrés.'),
    gate: l('Feasibility validated by the client sponsor.', 'Faisabilité validée par le sponsor client.'),
    deliverables: [l('Feasibility summary', 'Synthèse de faisabilité'), l('Site & constraint study', 'Étude site et contraintes')],
    responsible: l('Synapse project director · client sponsor', 'Directeur de projet Synapse · sponsor client'),
  },
  planning: {
    summary: l('Programme, permits and authority dependencies are consolidated.', 'Programme, permis et dépendances administratives consolidés.'),
    gate: l('Permit conditions understood and tracked.', 'Conditions du permis comprises et suivies.'),
    deliverables: [l('Master programme', 'Programme directeur'), l('Permit tracker', 'Suivi des permis')],
    responsible: l('Project administrator · permit authority', 'Administrateur projet · autorité des permis'),
  },
  design: {
    summary: l('Design coordination between architect, engineers and consultants.', 'Coordination de la conception entre architecte, ingénieurs et consultants.'),
    gate: l('Design package frozen for tender.', 'Dossier de conception gelé pour appel d’offres.'),
    deliverables: [l('Design package', 'Dossier de conception'), l('Technical review record', 'Dossier de revue technique')],
    responsible: l('Design & technical lead · lead architect', 'Responsable design & technique · architecte en chef'),
  },
  procurement: {
    summary: l('Prequalification, tender packages and contractor selection.', 'Préqualification, dossiers d’appel d’offres et sélection des entreprises.'),
    gate: l('Award recommendation approved by the client.', 'Recommandation d’attribution approuvée par le client.'),
    deliverables: [l('Prequalification analysis', 'Analyse de préqualification'), l('Tender package', 'Dossier d’appel d’offres')],
    responsible: l('Project director · client approver', 'Directeur de projet · approbateur client'),
  },
  execution: {
    summary: l('Works supervision, document control, validation and weekly reporting.', 'Supervision des travaux, contrôle documentaire, validation et reporting hebdomadaire.'),
    gate: l('Package complete and validation records signed.', 'Lot achevé et dossiers de validation signés.'),
    deliverables: [l('Site progress report', 'Rapport d’avancement chantier'), l('Validation record', 'Dossier de validation')],
    responsible: l('Project administrator · main contractor', 'Administrateur projet · entreprise générale'),
  },
  handover: {
    summary: l('Completion, punch lists, certificates and handover dossier.', 'Achèvement, réserves, certificats et dossier de livraison.'),
    gate: l('Handover accepted and defects period opened.', 'Livraison acceptée et période de garantie ouverte.'),
    deliverables: [l('Punch list', 'Liste de réserves'), l('Handover dossier', 'Dossier de livraison')],
    responsible: l('Project director · client representative', 'Directeur de projet · représentant du client'),
  },
  closed: {
    summary: l('Closeout, archive and lessons captured for the next mandate.', 'Clôture, archivage et enseignements capitalisés pour le mandat suivant.'),
    gate: l('Final report acknowledged by the client.', 'Rapport final accusé réception par le client.'),
    deliverables: [l('Closeout report', 'Rapport de clôture'), l('Archived document set', 'Jeu documentaire archivé')],
    responsible: l('Synapse project director', 'Directeur de projet Synapse'),
  },
}

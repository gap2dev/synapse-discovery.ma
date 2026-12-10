import { l } from '../types'
import type { Action, Decision, Issue, Risk } from '../types'

export const actions: Action[] = [
  {
    id: 'a-y1', projectId: 'p-yasmina', title: l('Resolve overdue structural review before façade freeze', 'Résoudre la revue structure en retard avant le gel de façade'),
    ownerId: 'u-leila', dueDate: '2026-12-08', priority: 'critical', status: 'in-progress',
    linkedType: 'document', linkedId: 'd-y3', createdBy: 'u-youssef', createdAt: '2026-12-01', source: 'human',
  },
  {
    id: 'a-y2', projectId: 'p-yasmina', title: l('Chase signed permit condition report', 'Relancer le rapport signé des conditions du permis'),
    ownerId: 'u-salma', dueDate: '2026-12-06', priority: 'critical', status: 'open',
    linkedType: 'document', linkedId: 'd-y4', stakeholderId: 's-authority', createdBy: 'u-salma', createdAt: '2026-11-28', source: 'human',
  },
  {
    id: 'a-y3', projectId: 'p-yasmina', title: l('Confirm BPE validation meeting with reviewer', 'Confirmer la réunion de validation BPE avec le relecteur'),
    ownerId: 'u-salma', dueDate: '2026-12-10', priority: 'high', status: 'open',
    linkedType: 'document', linkedId: 'd-y9', createdBy: 'u-salma', createdAt: '2026-12-08', source: 'human',
  },
  {
    id: 'a-y4', projectId: 'p-yasmina', title: l('Request updated funding schedule from bank', 'Demander l’échéancier de financement actualisé à la banque'),
    ownerId: 'u-karim', dueDate: '2026-12-12', priority: 'high', status: 'in-progress',
    linkedType: 'document', linkedId: 'd-y5', stakeholderId: 's-bank', createdBy: 'u-karim', createdAt: '2026-12-05', source: 'human',
  },
  {
    id: 'a-y5', projectId: 'p-yasmina', title: l('Archive superseded Villa Type B elevations', 'Archiver les élévations obsolètes Villa Type B'),
    ownerId: 'u-sara', dueDate: '2026-12-09', priority: 'medium', status: 'done',
    linkedType: 'document', linkedId: 'd-y10', createdBy: 'u-sara', createdAt: '2026-12-04', source: 'human',
  },
  {
    id: 'a-y6', projectId: 'p-yasmina', title: l('Prepare weekly progress report for client', 'Préparer le rapport d’avancement hebdomadaire client'),
    ownerId: 'u-sara', dueDate: '2026-12-11', priority: 'medium', status: 'open',
    linkedType: 'document', linkedId: 'd-y8', stakeholderId: 's-yasmina-client', createdBy: 'u-sara', createdAt: '2026-12-08', source: 'human',
  },
  {
    id: 'a-a1', projectId: 'p-atlas-ridge', title: l('Confirm geotechnical consultant appointment', 'Confirmer la nomination du consultant géotechnique'),
    ownerId: 'u-omar', dueDate: '2026-12-11', priority: 'high', status: 'open',
    linkedType: 'document', linkedId: 'd-a3', createdBy: 'u-omar', createdAt: '2026-12-05', source: 'human',
  },
  {
    id: 'a-a2', projectId: 'p-atlas-ridge', title: l('Submit building permit package', 'Déposer le dossier de permis de construire'),
    ownerId: 'u-sara', dueDate: '2026-12-10', priority: 'critical', status: 'in-progress',
    linkedType: 'document', linkedId: 'd-a1', createdBy: 'u-sara', createdAt: '2026-12-02', source: 'human',
  },
  {
    id: 'a-a3', projectId: 'p-atlas-ridge', title: l('Issue updated unit mix to sales team', 'Transmettre la mixité actualisée à l’équipe commerciale'),
    ownerId: 'u-omar', dueDate: '2026-12-18', priority: 'low', status: 'open',
    linkedType: 'document', linkedId: 'd-a2', createdBy: 'u-omar', createdAt: '2026-12-06', source: 'human',
  },
  {
    id: 'a-m1', projectId: 'p-medina', title: l('Escalate heritage pre-consultation non-response', 'Escalader l’absence de réponse à la pré-consultation patrimoniale'),
    ownerId: 'u-amine', dueDate: '2026-12-08', priority: 'critical', status: 'blocked',
    linkedType: 'document', linkedId: 'd-m1', createdBy: 'u-amine', createdAt: '2026-12-03', source: 'human',
  },
  {
    id: 'a-m2', projectId: 'p-medina', title: l('Collect operator brand standards', 'Collecter les standards de marque de l’exploitant'),
    ownerId: 'u-amine', dueDate: '2026-12-15', priority: 'medium', status: 'open',
    linkedType: 'document', linkedId: 'd-m3', createdBy: 'u-amine', createdAt: '2026-12-05', source: 'human',
  },
  {
    id: 'a-b1', projectId: 'p-anfa', title: l('Close Block C punch-list items', 'Clôturer les points de réserve du bloc C'),
    ownerId: 'u-omar', dueDate: '2026-12-12', priority: 'high', status: 'in-progress',
    linkedType: 'document', linkedId: 'd-b2', createdBy: 'u-omar', createdAt: '2026-12-04', source: 'human',
  },
  {
    id: 'a-b2', projectId: 'p-anfa', title: l('Send handover dossier index', 'Envoyer l’index du dossier de livraison'),
    ownerId: 'u-sara', dueDate: '2026-12-16', priority: 'medium', status: 'open',
    linkedType: 'document', linkedId: 'd-b1', createdBy: 'u-sara', createdAt: '2026-12-06', source: 'human',
  },
  {
    id: 'a-md1', projectId: 'p-marina', title: l('Validate retail mix with leasing', 'Valider la mixité commerciale avec le leasing'),
    ownerId: 'u-thomas', dueDate: '2026-12-19', priority: 'medium', status: 'open',
    linkedType: 'document', linkedId: 'd-md1', createdBy: 'u-thomas', createdAt: '2026-12-07', source: 'human',
  },
  {
    id: 'a-cf1', projectId: 'p-casa-finance', title: l('Resolve façade specification variance', 'Résoudre l’écart de spécification façade'),
    ownerId: 'u-thomas', dueDate: '2026-12-10', priority: 'high', status: 'in-progress',
    linkedType: 'document', linkedId: 'd-cf1', createdBy: 'u-thomas', createdAt: '2026-12-05', source: 'human',
  },
  {
    id: 'a-k1', projectId: 'p-kasbah', title: l('Issue concept design review comments', 'Émettre les commentaires de revue du concept'),
    ownerId: 'u-mehdi', dueDate: '2026-12-15', priority: 'high', status: 'open',
    linkedType: 'document', linkedId: 'd-k1', createdBy: 'u-mehdi', createdAt: '2026-12-08', source: 'human',
  },
]

export const issues: Issue[] = [
  {
    id: 'i-y1', projectId: 'p-yasmina', title: l('Missing roof load case in structural note', 'Cas de charge toiture manquant dans la note structure'),
    severity: 'high', ownerId: 'u-leila', status: 'investigating', openedAt: '2026-12-07',
    description: l('The hotel structural calculation note omits the roof plant load case. Review is blocked until the engineering office confirms the assumption.', 'La note de calcul structure de l’hôtel omet le cas de charge des équipements de toiture. La revue est bloquée jusqu’à confirmation par le bureau d’études.'),
  },
  {
    id: 'i-y2', projectId: 'p-yasmina', title: l('Plot schedule inconsistent with Master Plan Rev. C', 'Tableau des lots incohérent avec le plan directeur Rév. C'),
    severity: 'medium', ownerId: 'u-sara', status: 'open', openedAt: '2026-12-06',
    description: l('Three plot boundaries in the schedule do not match Rev. C geometry.', 'Trois limites de parcelles du tableau ne correspondent pas à la géométrie de la Rév. C.'),
  },
  {
    id: 'i-y3', projectId: 'p-yasmina', title: l('Superseded villa elevations still referenced', 'Élévations de villa obsolètes encore référencées'),
    severity: 'low', ownerId: 'u-sara', status: 'mitigated', openedAt: '2026-11-30',
    description: l('Two correspondence links still point to the superseded Type B elevation set; archival notice added.', 'Deux liens de correspondance pointent encore vers le jeu d’éléVations Type B obsolète ; un avis d’archivage a été ajouté.'),
  },
  {
    id: 'i-a1', projectId: 'p-atlas-ridge', title: l('Geotechnical scope not contractually confirmed', 'Périmètre géotechnique non confirmé contractuellement'),
    severity: 'high', ownerId: 'u-omar', status: 'open', openedAt: '2026-12-05',
    description: l('The consultant appointment letter does not include the additional boreholes requested by the design team.', 'La lettre de nomination du consultant n’inclut pas les sondages supplémentaires demandés par l’équipe design.'),
  },
  {
    id: 'i-a2', projectId: 'p-atlas-ridge', title: l('Permit package missing drainage study', 'Étude de drainage manquante dans le dossier de permis'),
    severity: 'medium', ownerId: 'u-sara', status: 'investigating', openedAt: '2026-12-08',
    description: l('The authority checklist requires a drainage study that is not yet in the package.', 'La liste de l’autorité exige une étude de drainage absente du dossier.'),
  },
  {
    id: 'i-m1', projectId: 'p-medina', title: l('Heritage authority pre-consultation unanswered', 'Pré-consultation patrimoniale sans réponse'),
    severity: 'critical', ownerId: 'u-amine', status: 'open', openedAt: '2026-12-02',
    description: l('No response received after 21 days. Feasibility validation cannot be completed without guidance.', 'Aucune réponse après 21 jours. La validation de faisabilité ne peut être finalisée sans orientation.'),
  },
  {
    id: 'i-b1', projectId: 'p-anfa', title: l('Elevator commissioning certificate pending', 'Certificat de mise en service des ascenseurs en attente'),
    severity: 'medium', ownerId: 'u-omar', status: 'mitigated', openedAt: '2026-11-15',
    description: l('Certificate received in draft; final signed copy expected before Block C completion.', 'Certificat reçu en brouillon ; copie finale signée attendue avant l’achèvement du bloc C.'),
  },
]

export const risks: Risk[] = [
  {
    id: 'r-y1', projectId: 'p-yasmina', title: l('Hotel structural review delays façade freeze', 'La revue structure hôtel retarde le gel de façade'),
    probability: 'high', impact: 'high', status: 'open', ownerId: 'u-leila',
    mitigation: l('Escalate to structural lead; run a parallel review of non-dependent packages.', 'Escalader au responsable structure ; mener en parallèle la revue des lots non dépendants.'),
  },
  {
    id: 'r-y2', projectId: 'p-yasmina', title: l('Funding disbursement timing', 'Calendrier de décaissement du financement'),
    probability: 'medium', impact: 'high', status: 'monitoring', ownerId: 'u-karim',
    mitigation: l('Weekly bank coordination and a six-week cash buffer. (Illustrative risk, not a confirmed financial position.)', 'Coordination bancaire hebdomadaire et un matelas de trésorerie de six semaines. (Risque illustratif, non une position financière confirmée.)'),
  },
  {
    id: 'r-y3', projectId: 'p-yasmina', title: l('Contractor prequalification pool too narrow', 'Vivier de préqualification entrepreneurs trop restreint'),
    probability: 'medium', impact: 'medium', status: 'open', ownerId: 'u-youssef',
    mitigation: l('Extend the shortlist to two additional qualified contractors before tender.', 'Étendre la liste courte à deux entrepreneurs qualifiés supplémentaires avant l’appel d’offres.'),
  },
  {
    id: 'r-y4', projectId: 'p-yasmina', title: l('Permit condition close-out slippage', 'Glissement de la clôture des conditions du permis'),
    probability: 'low', impact: 'high', status: 'monitoring', ownerId: 'u-salma',
    mitigation: l('Dedicated permit tracker and weekly authority check-in.', 'Suivi dédié des permis et point hebdomadaire avec l’autorité.'),
  },
  {
    id: 'r-a1', projectId: 'p-atlas-ridge', title: l('Building permit approval window', 'Fenêtre d’approbation du permis de construire'),
    probability: 'medium', impact: 'high', status: 'open', ownerId: 'u-omar',
    mitigation: l('Pre-submission review with the authority and a complete drainage study.', 'Revue de pré-dépôt avec l’autorité et étude de drainage complète.'),
  },
  {
    id: 'r-a2', projectId: 'p-atlas-ridge', title: l('Unit mix changes after sales launch', 'Modifications de mixité après lancement commercial'),
    probability: 'medium', impact: 'medium', status: 'monitoring', ownerId: 'u-omar',
    mitigation: l('Freeze the unit mix before brochure print and sales launch.', 'Geler la mixité avant impression de la brochure et lancement commercial.'),
  },
  {
    id: 'r-m1', projectId: 'p-medina', title: l('Heritage constraints increase design cost', 'Les contraintes patrimoniales augmentent le coût de conception'),
    probability: 'high', impact: 'high', status: 'open', ownerId: 'u-amine',
    mitigation: l('Early authority consultation and a conservation architect on the team.', 'Consultation précoce de l’autorité et architecte du patrimoine dans l’équipe.'),
  },
  {
    id: 'r-m2', projectId: 'p-medina', title: l('Hotel operator selection delay', 'Retard de sélection de l’exploitant hôtelier'),
    probability: 'medium', impact: 'medium', status: 'monitoring', ownerId: 'u-youssef',
    mitigation: l('Run parallel operator discussions with a clear evaluation grid.', 'Mener des discussions parallèles avec une grille d’évaluation claire.'),
  },
  {
    id: 'r-c1', projectId: 'p-casa-finance', title: l('Façade variance impacts lead time', 'L’écart façade impacte les délais de livraison'),
    probability: 'medium', impact: 'high', status: 'open', ownerId: 'u-thomas',
    mitigation: l('Design review this week; hold a provisional supplier slot.', 'Revue design cette semaine ; réserver un créneau fournisseur provisoire.'),
  },
]

export const decisions: Decision[] = [
  {
    id: 'dec-y1', projectId: 'p-yasmina',
    title: l('Approve Villa Type A façade package for tender', 'Approuver le dossier façade Villa Type A pour appel d’offres'),
    context: l('The package is complete except two cladding interface details. The design team recommends tender release with a reserved item.', 'Le dossier est complet hormis deux détails d’interface de bardage. L’équipe design recommande la mise en appel d’offres avec une réserve.'),
    requestedBy: 'u-leila', authority: 'owner', dueDate: '2026-12-12', status: 'pending',
    recommendation: l('Approve for tender with reserved item R-01, to be closed before contract award.', 'Approuver pour appel d’offres avec la réserve R-01, à clôturer avant attribution.'),
    options: [
      l('Approve for tender with reserve', 'Approuver pour appel d’offres avec réserve'),
      l('Return for full revision', 'Renvoyer pour révision complète'),
      l('Defer to the next design review', 'Reporter à la prochaine revue design'),
    ],
  },
  {
    id: 'dec-y2', projectId: 'p-yasmina',
    title: l('Select contractor prequalification shortlist', 'Sélectionner la liste courte de préqualification'),
    context: l('Seven contractors were assessed. Five meet the technical and financial thresholds; two require additional references.', 'Sept entrepreneurs ont été évalués. Cinq satisfont les seuils techniques et financiers ; deux nécessitent des références supplémentaires.'),
    requestedBy: 'u-youssef', authority: 'project-director', dueDate: '2026-12-16', status: 'pending',
    recommendation: l('Shortlist five contractors and keep two as reserve candidates.', 'Retenir cinq entrepreneurs et conserver deux candidats en réserve.'),
    options: [
      l('Shortlist five', 'Retenir cinq'),
      l('Shortlist seven with conditions', 'Retenir sept avec conditions'),
      l('Re-run prequalification', 'Relancer la préqualification'),
    ],
  },
  {
    id: 'dec-y3', projectId: 'p-yasmina',
    title: l('Confirm BPE validation approach for Block B', 'Confirmer l’approche de validation BPE du bloc B'),
    context: l('The validation record requires a named authorised reviewer and a dated confirmation step.', 'Le dossier de validation exige un relecteur habilité nommé et une étape de confirmation datée.'),
    requestedBy: 'u-salma', authority: 'owner', dueDate: '2026-11-27', status: 'approved',
    recommendation: l('Assign the technical reviewer and require dual confirmation for BPE states.', 'Nommer le relecteur technique et exiger une double confirmation pour les états BPE.'),
    options: [l('Approve dual confirmation', 'Approuver la double confirmation'), l('Single reviewer only', 'Relecteur unique uniquement')],
    decidedAt: '2026-11-27', decisionNote: 'Approved. Dual confirmation required for BPE states.',
  },
  {
    id: 'dec-a1', projectId: 'p-atlas-ridge',
    title: l('Approve revised residence unit mix', 'Approuver la mixité révisée des résidences'),
    context: l('The revised mix shifts six units from three-bedroom to two-bedroom to align with buyer demand.', 'La mixité révisée transfère six unités de trois chambres à deux chambres pour aligner avec la demande.'),
    requestedBy: 'u-omar', authority: 'owner', dueDate: '2026-12-14', status: 'pending',
    recommendation: l('Approve, provided the areas schedule is reissued with the permit package.', 'Approuver, sous réserve de réémettre le tableau des surfaces avec le dossier de permis.'),
    options: [l('Approve revised mix', 'Approuver la mixité révisée'), l('Keep original mix', 'Conserver la mixité initiale')],
  },
  {
    id: 'dec-m1', projectId: 'p-medina',
    title: l('Proceed with heritage pre-consultation escalation', 'Poursuivre l’escalade de la pré-consultation patrimoniale'),
    context: l('No authority response after 21 days. The feasibility milestone is exposed.', 'Aucune réponse de l’autorité après 21 jours. Le jalon de faisabilité est exposé.'),
    requestedBy: 'u-amine', authority: 'owner', dueDate: '2026-12-11', status: 'pending',
    recommendation: l('Escalate through the regional heritage office and inform the client.', 'Escalader via la direction régionale du patrimoine et informer le client.'),
    options: [l('Escalate formally', 'Escalader formellement'), l('Wait one more week', 'Attendre une semaine supplémentaire')],
  },
  {
    id: 'dec-b1', projectId: 'p-anfa',
    title: l('Accept Block A handover', 'Accepter la livraison du bloc A'),
    context: l('All punch-list items closed and certificates received.', 'Tous les points de réserve sont clos et les certificats reçus.'),
    requestedBy: 'u-omar', authority: 'project-director', dueDate: '2026-11-30', status: 'approved',
    recommendation: l('Accept handover and start the defects liability period.', 'Accepter la livraison et démarrer la période de garantie.'),
    options: [l('Accept', 'Accepter'), l('Defer', 'Reporter')],
    decidedAt: '2026-11-30', decisionNote: 'Accepted. Defects liability period opened.',
  },
]

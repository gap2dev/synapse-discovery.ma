import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Check,
  CircleDot,
  ClipboardList,
  Copy,
  FileBarChart,
  FileSearch,
  FileText,
  History,
  ListChecks,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  TriangleAlert,
  Wand2,
  Wrench,
  X,
} from 'lucide-react'
import { projectFieldReports, projectPaymentRequests, useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  InfoNote,
  SectionHeader,
  Select,
  Textarea,
} from '@/components/ui'
import { SimulatedProgress, useSimulatedTask } from '@/components/Animated'
import { cn, addDaysIso } from '@/lib/utils'
import type { AITask, L, Project } from '@/data/types'
import { l } from '@/data/types'

type AnalysisState = ReturnType<typeof useApp>['state']
type Translate = (key: string, vars?: Record<string, string | number>) => string
type SourceType = 'document' | 'task' | 'risk' | 'decision' | 'milestone' | 'fieldReport' | 'observation' | 'issue' | 'objective' | 'modification'

interface SuggestionDraft {
  id: string
  title: L
  rationale: L
  priority: 'low' | 'medium' | 'high' | 'critical'
  kind: 'action' | 'risk' | 'issue' | 'department' | 'verification'
  /** Participant or user id proposed for the accept flow. */
  responsibleId?: string
  suggestedDueDate?: string
}

interface AnalysisDraft {
  summary: L
  findings: { label: L; detail: L; tone: 'neutral' | 'warning' | 'risk' | 'positive' }[]
  suggestions: SuggestionDraft[]
  sources: { label: L; type: SourceType }[]
}

/** V2 scenarios use v2.* translation keys; the six original scenarios keep ai.tasks.* untouched. */
const V2_TASK_IDS: AITask[] = ['fieldReport', 'issue', 'duplicate', 'department', 'executive', 'operationalReport']
const V3_TASK_IDS: AITask[] = ['objective', 'modificationImpact', 'operational']

function isV2Task(id: AITask): boolean {
  return V2_TASK_IDS.includes(id)
}
function isV3Task(id: AITask): boolean {
  return V3_TASK_IDS.includes(id)
}

function sourceBadgeLabel(type: SourceType, t: Translate): string {
  const key = `status.sourceType.${type}`
  const label = t(key)
  if (label !== key) return label
  if (type === 'fieldReport') return t('v2.field.recentReports')
  if (type === 'observation') return t('v2.field.observations')
  if (type === 'issue') return t('common.issue')
  if (type === 'objective') return t('v3.objectives.title')
  if (type === 'modification') return t('v3.modifications.title')
  return label
}

const tasks: { id: AITask; icon: typeof Sparkles }[] = [
  { id: 'summary', icon: FileText },
  { id: 'document', icon: FileSearch },
  { id: 'extract', icon: ScanSearch },
  { id: 'risks', icon: ShieldAlert },
  { id: 'actions', icon: ListChecks },
  { id: 'report', icon: Wand2 },
  { id: 'fieldReport', icon: ClipboardList },
  { id: 'issue', icon: CircleDot },
  { id: 'duplicate', icon: Copy },
  { id: 'department', icon: Building2 },
  { id: 'executive', icon: BarChart3 },
  { id: 'operationalReport', icon: FileBarChart },
  { id: 'objective', icon: Target },
  { id: 'modificationImpact', icon: Wrench },
  { id: 'operational', icon: Sparkles },
]

/** Read-only helpers for the V2 deterministic scenarios. No state is mutated here. */
function projectObservations(state: AnalysisState, projectId: string) {
  return projectFieldReports(state, projectId).flatMap((report) =>
    report.observations.map((observation) => ({ report, observation })),
  )
}

function normaliseTitle(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]+/g, ' ').trim()
}

function titleTokens(value: string): string[] {
  return normaliseTitle(value).split(' ').filter((word) => word.length >= 4)
}

/** Simple normalised substring / shared-token overlap. Used only to flag possible duplicates. */
function titlesOverlap(first: string, second: string): boolean {
  const a = titleTokens(first)
  const b = titleTokens(second)
  if (!a.length || !b.length) return false
  const shared = a.filter((word) => b.includes(word))
  if (shared.length >= 2) return true
  if (shared.length === 1 && shared[0].length >= 6) return true
  const na = normaliseTitle(first)
  const nb = normaliseTitle(second)
  return Boolean(na && nb && (na.includes(nb) || nb.includes(na)))
}

function observationSeverity(observation: AnalysisState['fieldReports'][number]['observations'][number]): 'low' | 'medium' | 'high' | 'critical' {
  const overdue = Boolean(observation.dueDate && observation.dueDate < new Date().toISOString().slice(0, 10))
  if (observation.type === 'problem' && observation.workStatus === 'incomplete' && overdue) return 'critical'
  if (observation.type === 'problem' || observation.type === 'delay' || observation.workStatus === 'incomplete') return 'high'
  if (observation.type === 'unfinished-work' || observation.type === 'commitment') return 'medium'
  return 'low'
}

function resolveOwnerId(state: AnalysisState, candidateId: string | undefined, fallbackId: string): string {
  if (!candidateId) return fallbackId
  if (state.users.some((user) => user.id === candidateId)) return candidateId
  return state.participants.find((participant) => participant.id === candidateId)?.userId ?? fallbackId
}

function buildAnalysis(task: AITask, project: Project, state: AnalysisState, t: Translate): AnalysisDraft {
  const documents = state.documents.filter((doc) => doc.projectId === project.id)
  const risks = state.risks.filter((risk) => risk.projectId === project.id && risk.status === 'open')
  const actions = state.actions.filter((action) => action.projectId === project.id && action.status !== 'done')
  const tasksOpen = state.tasks.filter((item) => item.projectId === project.id && item.status !== 'done')
  const decisions = state.decisions.filter((item) => item.projectId === project.id && item.status === 'pending')
  const milestone = state.milestones.find((item) => item.id === project.nextMilestoneId)

  const baseSources: AnalysisDraft['sources'] = [
    { type: 'milestone', label: milestone?.name ?? l(project.name, project.name) },
    { type: 'document', label: documents[0]?.title ?? l('Project documents', 'Documents du projet') },
    { type: 'risk', label: risks[0]?.title ?? l('Risk register', 'Registre des risques') },
  ]

  const ownerSuggestion = (): SuggestionDraft => ({
    id: 'sg-actions-1',
    title: l(
      `Close out ${actions.length} open action${actions.length === 1 ? '' : 's'} before the next gate`,
      `Clôturer ${actions.length} action${actions.length === 1 ? '' : 's'} ouverte${actions.length === 1 ? '' : 's'} avant le prochain contrôle`,
    ),
    rationale: l(
      'Open actions linked to the upcoming milestone remain unassigned to a closeout owner.',
      'Les actions ouvertes liées au prochain jalon restent sans responsable de clôture.',
    ),
    priority: 'high',
    kind: 'action',
  })

  switch (task) {
    case 'summary':
      return {
        summary: l(
          `${project.name} is in the ${t(`status.phase.${project.phase}`)} phase with an illustrative progress of ${project.progress}%. ${documents.length} documents are held, ${risks.length} risks remain open and ${pendingCount(actions, tasksOpen)} operational items are outstanding.`,
          `${project.name} est en phase « ${t(`status.phase.${project.phase}`)} » avec un avancement illustratif de ${project.progress} %. ${documents.length} documents sont référencés, ${risks.length} risques restent ouverts et ${pendingCount(actions, tasksOpen)} éléments opérationnels sont en cours.`,
        ),
        findings: [
          { label: l('Schedule position', 'Positionnement calendrier'), detail: l(`Target delivery ${project.targetDate}. Next milestone: ${milestone?.name.en ?? 'not set'}.`, `Livraison cible ${project.targetDate}. Prochain jalon : ${milestone?.name.fr ?? 'non défini'}.`), tone: 'neutral' },
          { label: l('Operational load', 'Charge opérationnelle'), detail: l(`${tasksOpen.length} tasks and ${actions.length} actions remain open for this project.`, `${tasksOpen.length} tâches et ${actions.length} actions restent ouvertes sur ce projet.`), tone: tasksOpen.length > 4 ? 'warning' : 'positive' },
          { label: l('Documentation', 'Documentation'), detail: l(`${documents.filter((doc) => doc.status === 'in-review').length} document(s) are awaiting review.`, `${documents.filter((doc) => doc.status === 'in-review').length} document(s) sont en attente de revue.`), tone: documents.some((doc) => doc.status === 'in-review') ? 'warning' : 'positive' },
        ],
        suggestions: [ownerSuggestion()],
        sources: baseSources,
      }
    case 'document': {
      const doc = documents[0]
      return {
        summary: l(
          `Review of “${doc?.title.en ?? 'project document'}”: the document appears coherent with the project phase. Two clauses require human confirmation before circulation.`,
          `Revue de « ${doc?.title.fr ?? 'document du projet'} » : le document semble cohérent avec la phase du projet. Deux clauses nécessitent une confirmation humaine avant diffusion.`,
        ),
        findings: [
          { label: l('Completeness', 'Complétude'), detail: l('Sections, revision block and approval references are present.', 'Les sections, le bloc de révision et les références d’approbation sont présents.'), tone: 'positive' },
          { label: l('Points to verify', 'Points à vérifier'), detail: l('Budget references and the validity date of one attachment need confirmation.', 'Les références budgétaires et la date de validité d’une pièce jointe doivent être confirmées.'), tone: 'warning' },
          { label: l('Classification', 'Classification'), detail: l(`Suggested category: ${doc ? t(`docCategory.${doc.category}`) : 'technical'}. Requires human confirmation.`, `Catégorie suggérée : ${doc ? t(`docCategory.${doc.category}`) : 'technique'}. Confirmation humaine requise.`), tone: 'neutral' },
        ],
        suggestions: [
          {
            id: 'sg-doc-1',
            title: l('Route the document for technical review', 'Router le document pour revue technique'),
            rationale: l('The document is consistent enough to enter formal review, with the two flagged points raised.', 'Le document est suffisamment cohérent pour entrer en revue formelle, avec les deux points signalés.'),
            priority: 'medium',
            kind: 'action',
          },
        ],
        sources: [{ type: 'document', label: doc?.title ?? l('Document library', 'Bibliothèque documentaire') }],
      }
    }
    case 'extract':
      return {
        summary: l(
          'Structured extraction completed on the local dataset: project identifiers, milestone dates, owners and open commitments have been normalised into a review sheet.',
          'Extraction structurée terminée sur le jeu de données local : identifiants projet, dates de jalons, responsables et engagements ouverts ont été normalisés dans une fiche de revue.',
        ),
        findings: [
          { label: l('Identifiers', 'Identifiants'), detail: l(`Project code ${project.code}; owner assigned; ${documents.length} linked documents.`, `Code projet ${project.code} ; responsable affecté ; ${documents.length} documents liés.`), tone: 'positive' },
          { label: l('Commitments', 'Engagements'), detail: l(`${actions.length} open commitments extracted with dates and priorities.`, `${actions.length} engagements ouverts extraits avec dates et priorités.`), tone: 'neutral' },
          { label: l('Ambiguities', 'Ambiguïtés'), detail: l('One owner reference and one date field are ambiguous and must be resolved by a human.', 'Une référence de responsable et un champ de date sont ambigus et doivent être résolus par un humain.'), tone: 'warning' },
        ],
        suggestions: [
          {
            id: 'sg-extract-1',
            title: l('Reconcile ambiguous extracted fields', 'Réconcilier les champs extraits ambigus'),
            rationale: l('Two extracted values conflict with the register and should be corrected before reuse.', 'Deux valeurs extraites sont en conflit avec le registre et doivent être corrigées avant réutilisation.'),
            priority: 'medium',
            kind: 'action',
          },
        ],
        sources: [
          { type: 'document', label: documents[0]?.title ?? l('Document library', 'Bibliothèque documentaire') },
          { type: 'task', label: tasksOpen[0]?.title ?? l('Task list', 'Liste des tâches') },
        ],
      }
    case 'risks':
      return {
        summary: l(
          `${risks.length} open risk(s) are recorded for this project. The simulated review highlights schedule concentration around the next milestone and two dependencies without a confirmed owner.`,
          `${risks.length} risque(s) ouvert(s) sont enregistrés pour ce projet. La revue simulée souligne une concentration calendaire autour du prochain jalon et deux dépendances sans responsable confirmé.`,
        ),
        findings: [
          ...risks.slice(0, 3).map((risk) => ({
            label: risk.title,
            detail: l(`Probability ${risk.probability}, impact ${risk.impact}. Mitigation: ${risk.mitigation.en}`, `Probabilité ${risk.probability}, impact ${risk.impact}. Mitigation : ${risk.mitigation.fr}`),
            tone: risk.impact === 'high' ? ('risk' as const) : ('warning' as const),
          })),
          { label: l('Emerging signal', 'Signal émergent'), detail: l('Three deliverables converge on the same two-week window; sequencing should be confirmed.', 'Trois livrables convergent sur la même fenêtre de deux semaines ; le séquencement doit être confirmé.'), tone: 'warning' },
        ],
        suggestions: [
          {
            id: 'sg-risks-1',
            title: l('Document a contingency for milestone slippage', 'Documenter un plan de repli en cas de glissement du jalon'),
            rationale: l('The next milestone carries three converging deliverables and no documented fallback.', 'Le prochain jalon porte trois livrables convergents sans solution de repli documentée.'),
            priority: 'high',
            kind: 'risk',
          },
        ],
        sources: [
          { type: 'risk', label: risks[0]?.title ?? l('Risk register', 'Registre des risques') },
          { type: 'milestone', label: milestone?.name ?? l('Milestone plan', 'Plan de jalons') },
        ],
      }
    case 'actions':
      return {
        summary: l(
          'Suggested next actions are derived from open tasks, pending reviews and unresolved risks. Every suggestion remains a draft until a human accepts it.',
          'Les prochaines actions suggérées sont dérivées des tâches ouvertes, des revues en attente et des risques non résolus. Chaque suggestion reste un brouillon jusqu’à validation humaine.',
        ),
        findings: [
          { label: l('Immediate priority', 'Priorité immédiate'), detail: l(`${tasksOpen.filter((item) => item.priority === 'high' || item.priority === 'critical').length} high-priority tasks are open.`, `${tasksOpen.filter((item) => item.priority === 'high' || item.priority === 'critical').length} tâches de priorité élevée sont ouvertes.`), tone: 'warning' },
          { label: l('Decisions', 'Décisions'), detail: l(`${decisions.length} decision(s) are waiting for an authorised approver.`, `${decisions.length} décision(s) attendent un approbateur habilité.`), tone: decisions.length > 0 ? 'warning' : 'positive' },
        ],
        suggestions: [
          ownerSuggestion(),
          {
            id: 'sg-actions-2',
            title: l('Prepare the milestone readiness pack', 'Préparer le dossier de préparation du jalon'),
            rationale: l('The upcoming milestone requires evidence from documents currently in review.', 'Le prochain jalon exige des preuves issues de documents actuellement en revue.'),
            priority: 'medium',
            kind: 'action',
          },
        ],
        sources: [
          { type: 'task', label: tasksOpen[0]?.title ?? l('Task list', 'Liste des tâches') },
          { type: 'decision', label: decisions[0]?.title ?? l('Decision register', 'Registre des décisions') },
        ],
      }
    case 'fieldReport': {
      const reports = projectFieldReports(state, project.id)
      const observations = reports.flatMap((report) => report.observations)
      const incomplete = observations.filter((item) => item.workStatus === 'incomplete')
      const commitments = observations.filter((item) => item.type === 'commitment')
      const byType: Record<string, number> = {}
      const byWorkStatus: Record<string, number> = {}
      for (const item of observations) {
        byType[item.type] = (byType[item.type] ?? 0) + 1
        byWorkStatus[item.workStatus] = (byWorkStatus[item.workStatus] ?? 0) + 1
      }
      const typeSummary = Object.entries(byType).map(([key, count]) => `${t(`v2.observationType.${key}`)}: ${count}`).join(' · ') || t('common.none')
      const statusSummary = Object.entries(byWorkStatus).map(([key, count]) => `${t(`v2.workStatus.${key}`)}: ${count}`).join(' · ') || t('common.none')
      const firstIncomplete = incomplete[0]
      const findings: AnalysisDraft['findings'] = [
        { label: l('Observed facts (from reports)', 'Faits observés (rapports)'), detail: l(typeSummary, typeSummary), tone: 'neutral' },
        { label: l('Recorded work status', 'État des travaux enregistré'), detail: l(statusSummary, statusSummary), tone: 'neutral' },
        {
          label: l('Incomplete work', 'Travaux inachevés'),
          detail: l(
            incomplete.length ? incomplete.slice(0, 3).map((item) => `${item.title.en} — ${item.detail.en}`).join(' · ') : t('common.none'),
            incomplete.length ? incomplete.slice(0, 3).map((item) => `${item.title.fr} — ${item.detail.fr}`).join(' · ') : t('common.none'),
          ),
          tone: incomplete.length ? 'warning' : 'positive',
        },
        {
          label: l('Interpretation (simulated)', 'Interprétation (simulée)'),
          detail: l('Counts come from local records; they do not verify that work was completed.', 'Les décomptes proviennent des données locales ; ils ne vérifient pas l’achèvement des travaux.'),
          tone: 'neutral',
        },
      ]
      if (commitments.length) {
        findings.push({
          label: l('Commitments', 'Engagements'),
          detail: l(
            commitments.slice(0, 2).map((item) => `${item.title.en}${item.dueDate ? ` (${item.dueDate})` : ''}`).join(' · '),
            commitments.slice(0, 2).map((item) => `${item.title.fr}${item.dueDate ? ` (${item.dueDate})` : ''}`).join(' · '),
          ),
          tone: 'neutral',
        })
      }
      const suggestions: SuggestionDraft[] = []
      if (firstIncomplete) {
        suggestions.push({
          id: 'sg-fieldreport-1',
          title: l(`Open an issue: ${firstIncomplete.title.en}`, `Ouvrir un problème : ${firstIncomplete.title.fr}`),
          rationale: l(
            `${t('ai.simulated')}: ${firstIncomplete.detail.en} A human must confirm the observation before acting on it.`,
            `${t('ai.simulated')} : ${firstIncomplete.detail.fr} Une personne habilitée doit confirmer l’observation avant d’agir.`,
          ),
          priority: observationSeverity(firstIncomplete),
          kind: 'issue',
          responsibleId: firstIncomplete.responsibleId,
          suggestedDueDate: firstIncomplete.dueDate,
        })
      }
      suggestions.push({
        id: 'sg-fieldreport-2',
        title: l('Verify reported incomplete work', 'Vérifier les travaux signalés inachevés'),
        rationale: l(
          `${t('ai.simulated')}: a reviewer should confirm work status against evidence before closure.`,
          `${t('ai.simulated')} : un relecteur doit confirmer l’état des travaux à partir des preuves avant clôture.`,
        ),
        priority: 'medium',
        kind: 'verification',
      })
      const sources: AnalysisDraft['sources'] = []
      for (const report of reports.slice(0, 2)) sources.push({ type: 'fieldReport', label: report.title })
      for (const observation of observations.slice(0, 2)) sources.push({ type: 'observation', label: observation.title })
      return {
        summary: l(
          `${t('ai.simulated')}: ${reports.length} field report(s) and ${observations.length} observations were read for ${project.name}. Facts: ${typeSummary}. Work status: ${statusSummary}. Interpretation and completeness remain to be confirmed by a human.`,
          `${t('ai.simulated')} : ${reports.length} rapport(s) terrain et ${observations.length} observation(s) lus pour ${project.name}. Faits : ${typeSummary}. État des travaux : ${statusSummary}. L’interprétation et la complétude restent à confirmer par une personne habilitée.`,
        ),
        findings,
        suggestions,
        sources,
      }
    }
    case 'issue': {
      const candidates = projectObservations(state, project.id)
        .filter(({ observation }) => ['problem', 'delay', 'unfinished-work'].includes(observation.type))
        .slice(0, 4)
      const existing = state.issues.filter((item) => item.projectId === project.id)
      const findings: AnalysisDraft['findings'] = [
        {
          label: l('Candidate observations', 'Observations candidates'),
          detail: l(`${candidates.length} observation(s) of type problem, delay or unfinished work were inspected.`, `${candidates.length} observation(s) de type problème, retard ou travail inachevé ont été examinées.`),
          tone: 'neutral',
        },
        {
          label: l('Existing issues', 'Problèmes existants'),
          detail: l(`${existing.length} issue(s) are already recorded on this project.`, `${existing.length} problème(s) sont déjà enregistrés sur ce projet.`),
          tone: existing.length ? 'warning' : 'positive',
        },
        ...candidates.slice(0, 3).map(({ observation }) => ({
          label: observation.title,
          detail: l(
            `${t(`v2.observationType.${observation.type}`)} · ${t(`v2.workStatus.${observation.workStatus}`)} · ${t(`status.priority.${observationSeverity(observation)}`)} — ${observation.detail.en}`,
            `${t(`v2.observationType.${observation.type}`)} · ${t(`v2.workStatus.${observation.workStatus}`)} · ${t(`status.priority.${observationSeverity(observation)}`)} — ${observation.detail.fr}`,
          ),
          tone: (observationSeverity(observation) === 'critical' ? 'risk' : 'warning') as 'risk' | 'warning',
        })),
      ]
      const suggestions: SuggestionDraft[] = candidates.slice(0, 2).map(({ observation }, index) => ({
        id: `sg-issue-${index + 1}`,
        title: observation.title,
        rationale: l(
          `${t('ai.simulated')}: ${observation.detail.en} Proposed severity ${t(`status.priority.${observationSeverity(observation)}`)} is derived from work status and due date; a human must confirm.`,
          `${t('ai.simulated')} : ${observation.detail.fr} La gravité proposée ${t(`status.priority.${observationSeverity(observation)}`)} est déduite de l’état des travaux et de l’échéance ; une personne doit confirmer.`,
        ),
        priority: observationSeverity(observation),
        kind: 'issue',
        responsibleId: observation.responsibleId,
        suggestedDueDate: observation.dueDate,
      }))
      const sources: AnalysisDraft['sources'] = []
      for (const { report, observation } of candidates.slice(0, 2)) {
        sources.push({ type: 'fieldReport', label: report.title })
        sources.push({ type: 'observation', label: observation.title })
      }
      if (existing[0]) sources.push({ type: 'issue', label: existing[0].title })
      return {
        summary: l(
          `${t('ai.simulated')}: ${candidates.length} observation(s) were classified from work status and due date; ${existing.length} issue(s) already exist on this project. Every suggested issue remains a draft for human validation.`,
          `${t('ai.simulated')} : ${candidates.length} observation(s) ont été classées selon l’état des travaux et l’échéance ; ${existing.length} problème(s) existent déjà sur ce projet. Chaque problème suggéré reste un brouillon à valider par une personne.`,
        ),
        findings,
        suggestions,
        sources,
      }
    }
    case 'duplicate': {
      const observations = projectObservations(state, project.id)
      const actions = state.actions.filter((item) => item.projectId === project.id)
      const issues = state.issues.filter((item) => item.projectId === project.id)
      const pairs: { observation: AnalysisState['fieldReports'][number]['observations'][number]; other: L; sourceType: 'task' | 'issue' }[] = []
      for (const { observation } of observations) {
        for (const action of actions) {
          if (titlesOverlap(observation.title.en, action.title.en) || titlesOverlap(observation.title.fr, action.title.fr)) {
            pairs.push({ observation, other: action.title, sourceType: 'task' })
          }
        }
        for (const issue of issues) {
          if (titlesOverlap(observation.title.en, issue.title.en) || titlesOverlap(observation.title.fr, issue.title.fr)) {
            pairs.push({ observation, other: issue.title, sourceType: 'issue' })
          }
        }
      }
      const findings: AnalysisDraft['findings'] = [
        {
          label: l('Comparison scope', 'Périmètre de comparaison'),
          detail: l(`${observations.length} observations compared with ${actions.length} actions and ${issues.length} issues.`, `${observations.length} observations comparées à ${actions.length} actions et ${issues.length} problèmes.`),
          tone: 'neutral',
        },
        ...pairs.slice(0, 4).map((pair) => ({
          label: l('Possible duplicate', 'Doublon possible'),
          detail: l(`${pair.observation.title.en} ↔ ${pair.other.en}`, `${pair.observation.title.fr} ↔ ${pair.other.fr}`),
          tone: 'warning' as const,
        })),
      ]
      if (!pairs.length) {
        findings.push({
          label: l('No overlap detected', 'Aucun chevauchement détecté'),
          detail: l('No significant title overlap was found in the local records.', 'Aucun chevauchement significatif n’a été trouvé dans les données locales.'),
          tone: 'positive',
        })
      }
      const sources: AnalysisDraft['sources'] = []
      for (const pair of pairs.slice(0, 3)) {
        sources.push({ type: 'observation', label: pair.observation.title })
        sources.push({ type: pair.sourceType, label: pair.other })
      }
      if (!sources.length && observations[0]) sources.push({ type: 'observation', label: observations[0].observation.title })
      return {
        summary: l(
          `${t('ai.simulated')}: ${pairs.length} possible duplicate(s) flagged by comparing observation titles with action and issue titles. No record was changed; a human must review each match.`,
          `${t('ai.simulated')} : ${pairs.length} doublon(s) possible(s) signalé(s) en comparant les titres d’observations avec les titres d’actions et de problèmes. Aucun enregistrement n’a été modifié ; une personne doit examiner chaque correspondance.`,
        ),
        findings,
        suggestions: [{
          id: 'sg-duplicate-1',
          title: l(
            pairs.length ? 'Review possible duplicates before creating new records' : 'Keep records linked during review',
            pairs.length ? 'Examiner les doublons possibles avant de créer de nouveaux enregistrements' : 'Maintenir les enregistrements liés pendant la revue',
          ),
          rationale: l(
            `${t('ai.simulated')}: title overlap is a signal only. A reviewer must compare the underlying records before merging or creating anything.`,
            `${t('ai.simulated')} : la similarité de titre n’est qu’un signal. Un relecteur doit comparer les enregistrements sous-jacents avant toute fusion ou création.`,
          ),
          priority: 'medium',
          kind: 'verification',
        }],
        sources,
      }
    }
    case 'department': {
      const orgParticipants = state.participants.filter((item) => item.organizationId === state.organizationId)
      const orgDepartments = state.departments.filter((item) => item.organizationId === state.organizationId)
      const open = projectObservations(state, project.id).filter(
        ({ observation }) => observation.workStatus === 'incomplete' || ['problem', 'delay', 'unfinished-work'].includes(observation.type),
      )
      const counts = new Map<string, number>()
      for (const { observation } of open) {
        if (observation.responsibleId) counts.set(observation.responsibleId, (counts.get(observation.responsibleId) ?? 0) + 1)
      }
      const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1])
      const chosen = ranked
        .map(([id]) => orgParticipants.find((item) => item.id === id))
        .find((item): item is NonNullable<typeof item> => Boolean(item)) ?? orgParticipants[0]
      const department = (chosen?.departmentId ? orgDepartments.find((item) => item.id === chosen.departmentId) : undefined)
        ?? (chosen ? orgDepartments.find((item) => item.participantIds.includes(chosen.id)) : undefined)
        ?? orgDepartments[0]
      const findings: AnalysisDraft['findings'] = [
        { label: l('Suggested department', 'Département suggéré'), detail: department?.name ?? l('Not available', 'Non disponible'), tone: 'neutral' },
        { label: l('Suggested responsible party', 'Responsable suggéré'), detail: chosen ? l(chosen.name, chosen.name) : l('Not available', 'Non disponible'), tone: 'neutral' },
        {
          label: l('Open observations', 'Observations ouvertes'),
          detail: l(`${open.length} observation(s) require follow-up on this project.`, `${open.length} observation(s) nécessitent un suivi sur ce projet.`),
          tone: open.length ? 'warning' : 'positive',
        },
        {
          label: l('Routing note', 'Note de routage'),
          detail: l(
            `${t('ai.simulated')}: this is a routing proposal only. No membership, permission or assignment is changed.`,
            `${t('ai.simulated')} : il s’agit uniquement d’une proposition de routage. Aucune appartenance, permission ou affectation n’est modifiée.`,
          ),
          tone: 'neutral',
        },
      ]
      const suggestions: SuggestionDraft[] = chosen ? [{
        id: 'sg-department-1',
        title: l(
          `Route open observations to ${department?.name.en ?? t('common.department')}`,
          `Router les observations ouvertes vers ${department?.name.fr ?? t('common.department')}`,
        ),
        rationale: l(
          `${t('ai.simulated')}: ${chosen.name} is linked to ${counts.get(chosen.id) ?? 0} of the open observations. A human must confirm the assignment.`,
          `${t('ai.simulated')} : ${chosen.name} est lié à ${counts.get(chosen.id) ?? 0} des observations ouvertes. Une personne doit confirmer l’affectation.`,
        ),
        priority: 'medium',
        kind: 'department',
        responsibleId: chosen.id,
        suggestedDueDate: addDaysIso(7),
      }] : []
      const sources: AnalysisDraft['sources'] = []
      for (const { report, observation } of open.slice(0, 3)) {
        sources.push({ type: 'fieldReport', label: report.title })
        sources.push({ type: 'observation', label: observation.title })
      }
      return {
        summary: l(
          `${t('ai.simulated')}: based on ${open.length} open observation(s), ${department?.name.en ?? t('common.department')} and ${chosen?.name ?? t('common.unknown')} are proposed for follow-up. Assignment remains a human decision.`,
          `${t('ai.simulated')} : sur la base de ${open.length} observation(s) ouverte(s), ${department?.name.fr ?? t('common.department')} et ${chosen?.name ?? t('common.unknown')} sont proposés pour le suivi. L’affectation reste une décision humaine.`,
        ),
        findings,
        suggestions,
        sources,
      }
    }
    case 'executive': {
      const orgProjects = state.projects.filter((item) => item.organizationId === state.organizationId)
      const orgIds = orgProjects.map((item) => item.id)
      const openActions = state.actions.filter((item) => orgIds.includes(item.projectId) && item.status !== 'done')
      const pendingDocs = state.documents.filter((item) => item.organizationId === state.organizationId && item.status === 'in-review')
      const pendingDecisions = state.decisions.filter((item) => orgIds.includes(item.projectId) && item.status === 'pending')
      const reports = projectFieldReports(state)
      const payments = projectPaymentRequests(state)
      const openPayments = payments.filter((item) => ['submitted', 'in-review', 'missing-info'].includes(item.status))
      const onTrack = orgProjects.filter((item) => item.health === 'on-track').length
      const attention = orgProjects.filter((item) => item.health === 'attention').length
      const atRisk = orgProjects.filter((item) => item.health === 'at-risk').length
      const healthDetail = `${orgProjects.length} projects: ${t('status.health.on-track')} ${onTrack} · ${t('status.health.attention')} ${attention} · ${t('status.health.at-risk')} ${atRisk}.`
      const findings: AnalysisDraft['findings'] = [
        { label: l('Portfolio health', 'Santé du portefeuille'), detail: l(healthDetail, healthDetail), tone: atRisk ? 'warning' : 'positive' },
        {
          label: l('Operational load', 'Charge opérationnelle'),
          detail: l(`${openActions.length} open actions · ${pendingDocs.length} document review(s) · ${pendingDecisions.length} pending decision(s).`, `${openActions.length} actions ouvertes · ${pendingDocs.length} revue(s) documentaire(s) · ${pendingDecisions.length} décision(s) en attente.`),
          tone: 'neutral',
        },
        {
          label: l('Field activity', 'Activité terrain'),
          detail: l(`${reports.length} field report(s) and ${reports.reduce((sum, report) => sum + report.observations.length, 0)} observation(s) recorded.`, `${reports.length} rapport(s) terrain et ${reports.reduce((sum, report) => sum + report.observations.length, 0)} observation(s) enregistrées.`),
          tone: 'neutral',
        },
        {
          label: l('Financial coordination', 'Coordination financière'),
          detail: l(`${openPayments.length} payment request(s) await review out of ${payments.length} recorded.`, `${openPayments.length} demande(s) de paiement attendent une revue sur ${payments.length} enregistrées.`),
          tone: openPayments.length ? 'warning' : 'positive',
        },
      ]
      const sources: AnalysisDraft['sources'] = [
        { type: 'task', label: l('Open actions across projects', 'Actions ouvertes tous projets') },
        { type: 'document', label: l('Documents in review', 'Documents en revue') },
        { type: 'milestone', label: l('Portfolio health', 'Santé du portefeuille') },
        { type: 'fieldReport', label: l('Field reports across projects', 'Rapports terrain tous projets') },
      ]
      return {
        summary: l(
          `${t('ai.simulated')}: portfolio brief over ${orgProjects.length} project(s). ${openActions.length} open action(s), ${pendingDocs.length + pendingDecisions.length} pending approval(s), ${reports.length} field report(s) and ${openPayments.length} payment request(s) awaiting review. Figures are illustrative; a human must validate the brief.`,
          `${t('ai.simulated')} : synthèse portefeuille sur ${orgProjects.length} projet(s). ${openActions.length} action(s) ouverte(s), ${pendingDocs.length + pendingDecisions.length} approbation(s) en attente, ${reports.length} rapport(s) terrain et ${openPayments.length} demande(s) de paiement à examiner. Les chiffres sont illustratifs ; une personne doit valider la synthèse.`,
        ),
        findings,
        suggestions: [{
          id: 'sg-executive-1',
          title: l('Prepare an executive follow-up brief', 'Préparer une note de suivi exécutive'),
          rationale: l(
            `${t('ai.simulated')}: consolidate the open registers and approvals above into a review-ready brief. No approval is granted by this output.`,
            `${t('ai.simulated')} : consolider les registres ouverts et les approbations ci-dessus en une note prête à relire. Aucune approbation n’est accordée par cette sortie.`,
          ),
          priority: 'high',
          kind: 'action',
          responsibleId: project.ownerId,
          suggestedDueDate: addDaysIso(7),
        }],
        sources,
      }
    }

    case 'objective': {
      const objectives = state.objectives.filter((o) => o.projectId === project.id)
      const overdue = objectives.filter((o) => o.status !== 'completed' && o.targetDate < new Date().toISOString().slice(0, 10))
      const delayed = objectives.filter((o) => o.status === 'delayed')
      const avg = objectives.length ? Math.round(objectives.reduce((s, o) => s + o.progress, 0) / objectives.length) : 0
      return {
        summary: l(
          `${t('ai.simulated')}: ${objectives.length} objective(s) reviewed. Average progress ${avg}%. ${overdue.length} overdue, ${delayed.length} delayed. This analysis is illustrative and does not change objective status automatically.`,
          `${t('ai.simulated')} : ${objectives.length} objectif(s) analysé(s). Avancement moyen ${avg} %. ${overdue.length} en retard, ${delayed.length} retardé(s). Cette analyse est illustrative et ne modifie pas automatiquement les statuts.`,
        ),
        findings: [
          { label: l('Progress snapshot', 'Aperçu avancement'), detail: l(`Average progress ${avg}% across ${objectives.length} objective(s).`, `Avancement moyen ${avg} % sur ${objectives.length} objectif(s).`), tone: avg >= 60 ? 'positive' : 'warning' },
          { label: l('Overdue / delayed', 'En retard / retardés'), detail: l(`${overdue.length} overdue objective(s), ${delayed.length} marked delayed.`, `${overdue.length} objectif(s) en retard, ${delayed.length} marqués retardés.`), tone: overdue.length ? 'risk' : 'positive' },
          { label: l('Human confirmation', 'Confirmation humaine'), detail: l('Objective completion requires verified work and human confirmation.', 'L’achèvement des objectifs nécessite des travaux vérifiés et une confirmation humaine.'), tone: 'neutral' },
        ],
        suggestions: overdue.slice(0, 2).map((o, i) => ({
          id: `sg-obj-${i + 1}`,
          title: l(`Review overdue objective: ${o.title.en}`, `Réviser l’objectif en retard : ${o.title.fr}`),
          rationale: l(`${t('ai.simulated')}: target date ${o.targetDate} has passed; confirm blockers and next steps.`, `${t('ai.simulated')} : la date cible ${o.targetDate} est dépassée ; confirmer les blocages et prochaines étapes.`),
          priority: 'high' as const,
          kind: 'action' as const,
          responsibleId: o.responsibleIds[0] ?? project.ownerId,
          suggestedDueDate: addDaysIso(3),
          linkedType: 'milestone' as const,
          linkedId: o.id,
        })),
        sources: objectives.slice(0, 4).map((o) => ({ type: 'objective' as const, label: o.title })),
      }
    }
    case 'modificationImpact': {
      const mods = state.workModifications.filter((m) => m.projectId === project.id)
      const pending = mods.filter((m) => m.status === 'requested' || m.status === 'under-review')
      const additional = mods.filter((m) => m.type === 'additional-work')
      const impacted = mods.filter((m) => m.impact && ((m.impact.estAdditionalCost ?? 0) > 0 || (m.impact.estTimeImpactDays ?? 0) > 0))
      return {
        summary: l(
          `${t('ai.simulated')}: ${mods.length} work modification(s) reviewed (${pending.length} pending). ${additional.length} involve additional work; ${impacted.length} carry illustrative cost/time impact. No instruction becomes active without approval.`,
          `${t('ai.simulated')} : ${mods.length} modification(s) examinée(s) (${pending.length} en attente). ${additional.length} concernent des travaux supplémentaires ; ${impacted.length} ont un impact coût/délai illustratif. Aucune instruction ne devient active sans approbation.`,
        ),
        findings: [
          { label: l('Pending review', 'En attente de revue'), detail: l(`${pending.length} modification(s) await review/approval.`, `${pending.length} modification(s) en attente de revue/approbation.`), tone: pending.length ? 'warning' : 'positive' },
          { label: l('Additional work / impact', 'Travaux supplémentaires / impact'), detail: l(`${additional.length} additional-work request(s); ${impacted.length} with illustrative impact recorded.`, `${additional.length} demande(s) de travaux supplémentaires ; ${impacted.length} avec impact illustratif renseigné.`), tone: impacted.length ? 'warning' : 'neutral' },
          { label: l('Approval boundary', 'Limite d’approbation'), detail: l('Requested changes are not instructions until approved by an authorized reviewer.', 'Les changements demandés ne sont pas des instructions tant qu’ils ne sont pas approuvés.'), tone: 'neutral' },
        ],
        suggestions: pending.slice(0, 2).map((m, i) => ({
          id: `sg-mod-${i + 1}`,
          title: l(`Review modification request: ${m.title.en}`, `Examiner la demande de modification : ${m.title.fr}`),
          rationale: l(`${t('ai.simulated')}: confirm scope, impact, and approval decision before assignment.`, `${t('ai.simulated')} : confirmer le périmètre, l’impact et la décision d’approbation avant affectation.`),
          priority: 'high' as const,
          kind: 'action' as const,
          responsibleId: project.ownerId,
          suggestedDueDate: addDaysIso(2),
        })),
        sources: mods.slice(0, 4).map((m) => ({ type: 'modification' as const, label: m.title })),
      }
    }
    case 'operational': {
      const objectives = state.objectives.filter((o) => o.projectId === project.id)
      const mods = state.workModifications.filter((m) => m.projectId === project.id)
      const overdue = objectives.filter((o) => o.status !== 'completed' && o.targetDate < new Date().toISOString().slice(0, 10))
      const pendingMods = mods.filter((m) => m.status === 'requested' || m.status === 'under-review')
      return {
        summary: l(
          `${t('ai.simulated')}: operational snapshot — ${objectives.length} objective(s), ${mods.length} modification(s). ${overdue.length} objective(s) overdue, ${pendingMods.length} modification(s) pending review. Recommendations are illustrative; humans decide and approve.`,
          `${t('ai.simulated')} : aperçu opérationnel — ${objectives.length} objectif(s), ${mods.length} modification(s). ${overdue.length} objectif(s) en retard, ${pendingMods.length} modification(s) en attente de revue. Recommandations illustratives ; les humains décident et approuvent.`,
        ),
        findings: [
          { label: l('Objectives', 'Objectifs'), detail: l(`${objectives.filter((o)=>o.status==='completed').length}/${objectives.length} completed; ${overdue.length} overdue.`, `${objectives.filter((o)=>o.status==='completed').length}/${objectives.length} terminés ; ${overdue.length} en retard.`), tone: overdue.length ? 'warning' : 'positive' },
          { label: l('Modifications', 'Modifications'), detail: l(`${pendingMods.length} pending review; ${mods.filter((m)=>m.status==='verified').length} verified.`, `${pendingMods.length} en attente de revue ; ${mods.filter((m)=>m.status==='verified').length} vérifiées.`), tone: pendingMods.length ? 'warning' : 'neutral' },
          { label: l('Coordination', 'Coordination'), detail: l('Prioritize overdue objectives and pending modification approvals to reduce operational drift.', 'Prioriser les objectifs en retard et les approbations de modifications en attente pour réduire la dérive opérationnelle.'), tone: 'neutral' },
        ],
        suggestions: [
          ...(overdue[0] ? [{ id: 'sg-op-1', title: l(`Recover overdue objective: ${overdue[0].title.en}`, `Rattraper l’objectif en retard : ${overdue[0].title.fr}`), rationale: l(`${t('ai.simulated')}: confirm blocker and owner action.`, `${t('ai.simulated')} : confirmer le blocage et l’action responsable.`), priority: 'high' as const, kind: 'action' as const, responsibleId: overdue[0].responsibleIds[0] ?? project.ownerId, suggestedDueDate: addDaysIso(2) }] : []),
          ...(pendingMods[0] ? [{ id: 'sg-op-2', title: l(`Decide pending modification: ${pendingMods[0].title.en}`, `Décider la modification en attente : ${pendingMods[0].title.fr}`), rationale: l(`${t('ai.simulated')}: review impact and approve/reject with traceability.`, `${t('ai.simulated')} : examiner l’impact et approuver/rejeter avec traçabilité.`), priority: 'high' as const, kind: 'action' as const, responsibleId: project.ownerId, suggestedDueDate: addDaysIso(2) }] : []),
        ],
        sources: [
          ...objectives.slice(0, 2).map((o) => ({ type: 'objective' as const, label: o.title })),
          ...mods.slice(0, 2).map((m) => ({ type: 'modification' as const, label: m.title })),
        ],
      }
    }
    case 'operationalReport': {
      const reports = projectFieldReports(state, project.id)
      const observations = reports.flatMap((report) => report.observations)
      const evidence = state.evidence.filter((item) => item.projectId === project.id)
      const verifications = state.verifications.filter((item) => item.projectId === project.id)
      const passed = verifications.filter((item) => item.outcome === 'passed').length
      const failed = verifications.filter((item) => item.outcome === 'failed').length
      const incomplete = observations.filter((item) => item.workStatus === 'incomplete')
      const findings: AnalysisDraft['findings'] = [
        {
          label: l('Report inventory', 'Inventaire des rapports'),
          detail: l(`${reports.length} field report(s) and ${observations.length} observation(s) are held for this project.`, `${reports.length} rapport(s) terrain et ${observations.length} observation(s) sont enregistrés pour ce projet.`),
          tone: 'neutral',
        },
        {
          label: l('Evidence placeholders', 'Pièces jointes simulées'),
          detail: l(`${evidence.length} evidence item(s), of which ${evidence.filter((item) => item.verified).length} are marked verified.`, `${evidence.length} pièce(s) jointe(s), dont ${evidence.filter((item) => item.verified).length} marquées comme vérifiées.`),
          tone: 'neutral',
        },
        {
          label: l('Verification results', 'Résultats de vérification'),
          detail: l(`${passed} passed · ${failed} failed. Failed checks require follow-up.`, `${passed} réussie(s) · ${failed} échouée(s). Les vérifications échouées nécessitent un suivi.`),
          tone: failed ? 'warning' : 'positive',
        },
        {
          label: l('Open follow-up', 'Suivi ouvert'),
          detail: l(`${incomplete.length} observation(s) remain incomplete and need verification before closure.`, `${incomplete.length} observation(s) restent inachevées et nécessitent une vérification avant clôture.`),
          tone: incomplete.length ? 'warning' : 'positive',
        },
        {
          label: l('Human review required', 'Revue humaine requise'),
          detail: l(
            `${t('ai.simulated')}: this structured draft is assembled from local records and must be validated before circulation.`,
            `${t('ai.simulated')} : ce brouillon structuré est assemblé à partir de données locales et doit être validé avant diffusion.`,
          ),
          tone: 'neutral',
        },
      ]
      const sources: AnalysisDraft['sources'] = []
      for (const report of reports.slice(0, 2)) sources.push({ type: 'fieldReport', label: report.title })
      for (const observation of observations.slice(0, 2)) sources.push({ type: 'observation', label: observation.title })
      if (evidence[0]) sources.push({ type: 'document', label: evidence[0].title })
      return {
        summary: l(
          `${t('ai.simulated')}: operational draft for ${project.name} in the ${t(`status.phase.${project.phase}`)} phase. It structures ${reports.length} field report(s), ${observations.length} observation(s), ${evidence.length} evidence placeholder(s) and ${verifications.length} verification record(s). Human review required before circulation.`,
          `${t('ai.simulated')} : brouillon opérationnel pour ${project.name} en phase « ${t(`status.phase.${project.phase}`)} ». Il structure ${reports.length} rapport(s) terrain, ${observations.length} observation(s), ${evidence.length} pièce(s) jointe(s) simulée(s) et ${verifications.length} vérification(s). Revue humaine requise avant diffusion.`,
        ),
        findings,
        suggestions: [{
          id: 'sg-opreport-1',
          title: l('Verify evidence and review the draft before circulation', 'Vérifier les preuves et relire le brouillon avant diffusion'),
          rationale: l(
            `${t('ai.simulated')}: the draft cites local records only. An authorised reviewer must confirm each statement before the report is shared.`,
            `${t('ai.simulated')} : le brouillon cite uniquement des données locales. Un relecteur habilité doit confirmer chaque affirmation avant diffusion.`,
          ),
          priority: 'high',
          kind: 'verification',
          responsibleId: project.ownerId,
          suggestedDueDate: addDaysIso(5),
        }],
        sources,
      }
    }
    case 'report':
    default:
      return {
        summary: l(
          `Operational draft for ${project.name}: the project is in the ${t(`status.phase.${project.phase}`)} phase. This draft consolidates planning, document review status, register exposure and pending approvals into a review-ready narrative.`,
          `Brouillon opérationnel pour ${project.name} : le projet est en phase « ${t(`status.phase.${project.phase}`)} ». Ce brouillon consolide la planification, l’état des revues documentaires, l’exposition du registre et les approbations en attente en une synthèse prête à réviser.`,
        ),
        findings: [
          { label: l('Planning', 'Planification'), detail: l(`${state.milestones.filter((item) => item.projectId === project.id && item.status !== 'done').length} milestone(s) remain open.`, `${state.milestones.filter((item) => item.projectId === project.id && item.status !== 'done').length} jalon(s) restent ouverts.`), tone: 'neutral' },
          { label: l('Governance', 'Gouvernance'), detail: l(`${decisions.length} decision(s) and ${documents.filter((doc) => doc.status === 'in-review').length} document review(s) are pending.`, `${decisions.length} décision(s) et ${documents.filter((doc) => doc.status === 'in-review').length} revue(s) documentaire(s) sont en attente.`), tone: 'warning' },
          { label: l('Delivery', 'Livraison'), detail: l(`Target date ${project.targetDate}; progress is illustrative only.`, `Date cible ${project.targetDate} ; l’avancement est purement illustratif.`), tone: 'neutral' },
        ],
        suggestions: [ownerSuggestion()],
        sources: baseSources,
      }
  }
}

function pendingCount(actions: unknown[], tasks: unknown[]): number {
  return actions.length + tasks.length
}

export function AIWorkspacePage() {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [params] = useSearchParams()
  const orgProjects = state.projects.filter((project) => project.organizationId === state.organizationId)
  const [projectId, setProjectId] = useState(params.get('project') ?? state.projectId)
  const [task, setTask] = useState<AITask>('summary')
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState<AnalysisDraft | null>(null)
  const [handled, setHandled] = useState<Record<string, 'accepted' | 'dismissed'>>({})
  const runner = useSimulatedTask()

  const project = orgProjects.find((item) => item.id === projectId) ?? orgProjects[0]
  const taskLabel = (id: AITask) => (isV3Task(id) ? t(`v3.aiTasks.${id}`) : isV2Task(id) ? t(`v2.aiTasks.${id}`) : t(`ai.tasks.${id}`))
  const taskDesc = (id: AITask) => (isV3Task(id) ? t(`v3.aiDesc.${id}`) : isV2Task(id) ? t(`v2.aiDesc.${id}`) : t(`ai.tasks.${id}Desc`))
  const currentTaskDesc = taskDesc(task)

  useEffect(() => {
    const fromQuery = params.get('project')
    if (fromQuery && orgProjects.some((item) => item.id === fromQuery)) setProjectId(fromQuery)
  }, [params, orgProjects])

  const history = state.aiHistory.filter((entry) => entry.projectId === project?.id).slice(0, 6)

  const steps = useMemo(
    () => [
      t('ai.scope'),
      t('ai.sources'),
      t('ai.findings'),
      t('ai.suggestions'),
      t('ai.reviewRequired'),
    ],
    [t],
  )

  const generate = () => {
    if (!project) return
    setResult(null)
    setHandled({})
    runner.start(steps, 1800)
  }

  useEffect(() => {
    if (!runner.running && runner.done && !result) {
      setResult(buildAnalysis(task, project, state, t))
    }
  }, [runner.running, runner.done, result, task, project, state, t])

  const accept = (suggestion: SuggestionDraft) => {
    if (!project) return
    if (suggestion.kind === 'issue') {
      // Issue suggestions become a real draft issue, owned by the proposed participant/user when resolvable.
      dispatch({
        type: 'issue-create',
        input: {
          projectId: project.id,
          title: suggestion.title.en,
          description: suggestion.rationale.en,
          severity: 'high',
          ownerId: resolveOwnerId(state, suggestion.responsibleId, project.ownerId),
        },
      })
    } else if (suggestion.kind === 'department') {
      // Department routing stays an ordinary draft action, with a resolved owner and proposed due date.
      dispatch({
        type: 'ai-accepted',
        projectId: project.id,
        task,
        suggestion: {
          projectId: project.id,
          title: suggestion.title.en,
          ownerId: resolveOwnerId(state, suggestion.responsibleId, project.ownerId),
          dueDate: suggestion.suggestedDueDate ?? addDaysIso(14),
          priority: suggestion.priority,
          source: 'ai',
        },
      })
    } else {
      dispatch({
        type: 'ai-accepted',
        projectId: project.id,
        task,
        suggestion: {
          projectId: project.id,
          title: suggestion.title.en,
          ownerId: project.ownerId,
          dueDate: addDaysIso(14),
          priority: suggestion.priority,
          source: 'ai',
        },
      })
    }
    setHandled((current) => ({ ...current, [suggestion.id]: 'accepted' }))
    toast(t('ai.accepted'), 'success')
  }

  const dismiss = (suggestion: SuggestionDraft) => {
    if (!project) return
    dispatch({ type: 'ai-dismissed', projectId: project.id, task })
    setHandled((current) => ({ ...current, [suggestion.id]: 'dismissed' }))
    toast(t('ai.dismissed'), 'default')
  }

  if (!project) {
    return <Card><EmptyState icon={Bot} title={t('empty.noProject')} description={t('empty.noProjectDesc')} /></Card>
  }

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Sparkles className="size-3.5" /> {t('ai.simulated')} · {t('ai.noModel')}</>}
        title={t('ai.title')}
        description={t('ai.description')}
        actions={<Badge tone="violet" dot>{t('ai.simulated')}</Badge>}
      />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <Card className="p-4">
            <CardHeader title={t('ai.projectContext')} description={t('ai.analysisScope')} icon={Bot} />
            <div className="mt-3">
              <Field label={t('ai.scope')}>
                <Select value={project.id} onChange={(event) => { setProjectId(event.target.value); setResult(null); runner.reset() }}>
                  {orgProjects.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <Mini label={t('common.progress')} value={`${project.progress}%`} />
              <Mini label={t('exec.kpiActions')} value={String(state.actions.filter((a) => a.projectId === project.id && a.status !== 'done').length)} />
              <Mini label={t('exec.kpiApprovals')} value={String(state.documents.filter((d) => d.projectId === project.id && d.status === 'in-review').length)} />
            </div>
            <Field label={t('ai.task')} className="mt-3">
              <div className="grid grid-cols-2 gap-1.5">
                {tasks.map((entry) => {
                  const Icon = entry.icon
                  const active = task === entry.id
                  return (
                    <button
                      key={entry.id}
                      onClick={() => { setTask(entry.id); setResult(null); runner.reset() }}
                      className={cn(
                        'flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] transition-colors',
                        active ? 'border-violet-400/35 bg-violet-400/[0.09] text-violet-100' : 'border-ink-600/60 text-mist-400 hover:border-ink-500 hover:text-mist-200',
                      )}
                    >
                      <Icon className="size-3.5 shrink-0" strokeWidth={1.7} />
                      <span className="truncate">{taskLabel(entry.id)}</span>
                    </button>
                  )
                })}
              </div>
            </Field>
            <div className="mt-3">
              <Field label={t('ai.task')} hint={currentTaskDesc}>
                <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder={t('ai.promptPlaceholder')} className="min-h-16 text-[12px]" />
              </Field>
            </div>
            <Button variant="primary" icon={Sparkles} className="mt-3 w-full" disabled={runner.running} onClick={generate}>
              {runner.running ? t('ai.generating') : t('ai.generate')}
            </Button>
            <InfoNote tone="violet" icon={ShieldCheck} className="mt-3">{t('ai.reviewNote')}</InfoNote>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-ink-600/60 p-4">
              <CardHeader title={t('ai.history')} description={t('ai.historyDesc')} icon={History} />
            </div>
            {history.length === 0 ? (
              <EmptyState icon={History} title={t('ai.noHistory')} description={t('ai.noHistoryDesc')} className="py-8" />
            ) : (
              <div className="divide-y divide-ink-700/60">
                {history.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2 px-3.5 py-2">
                    <span className="size-1.5 rounded-full bg-violet-400" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11.5px] text-mist-200">{taskLabel(entry.task)}</div>
                      <div className="text-[9.5px] text-mist-500">{fmt.relative(entry.at)}</div>
                    </div>
                    <span className="text-[9.5px] text-emerald-300/80">{t('ai.acceptedCount', { n: entry.accepted })}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-600/60 px-4 py-3">
            <CardHeader title={t('ai.result')} description={currentTaskDesc} icon={Sparkles} />
            <Badge tone="amber">{t('ai.reviewRequired')}</Badge>
          </div>
          <div className="p-4">
            {runner.running ? (
              <Card className="border-violet-400/20 bg-violet-400/[0.03] p-4">
                <SimulatedProgress steps={steps} step={runner.step} />
              </Card>
            ) : !result ? (
              <EmptyState icon={Sparkles} title={t('ai.outputEmpty')} description={t('ai.outputEmptyDesc')} className="py-16" />
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg border border-violet-400/25 bg-violet-400/[0.05] p-3.5">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-violet-200/90">
                    <Sparkles className="size-3" /> {t('ai.simulated')} · simulation-v1
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-mist-200">{loc(result.summary)}</p>
                </div>

                <div>
                  <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">{t('ai.findings')}</div>
                  <div className="space-y-1.5">
                    {result.findings.map((finding, index) => {
                      const Icon = finding.tone === 'risk' ? TriangleAlert : finding.tone === 'warning' ? ShieldAlert : finding.tone === 'positive' ? ShieldCheck : FileText
                      return (
                        <div key={index} className={cn(
                          'flex items-start gap-2 rounded-lg border p-2.5',
                          finding.tone === 'risk' ? 'border-rose-400/25 bg-rose-400/[0.05]' : finding.tone === 'warning' ? 'border-amber-400/25 bg-amber-400/[0.05]' : finding.tone === 'positive' ? 'border-emerald-400/25 bg-emerald-400/[0.05]' : 'border-ink-600/60 bg-ink-800/40',
                        )}>
                          <Icon className={cn('mt-0.5 size-3.5 shrink-0', finding.tone === 'risk' ? 'text-rose-300' : finding.tone === 'warning' ? 'text-amber-300' : finding.tone === 'positive' ? 'text-emerald-300' : 'text-mist-400')} />
                          <div>
                            <div className="text-[11.5px] font-medium text-mist-100">{loc(finding.label)}</div>
                            <div className="mt-0.5 text-[11px] leading-relaxed text-mist-400">{loc(finding.detail)}</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">
                    <span>{t('ai.suggestions')}</span>
                    <span className="text-mist-600">{t('ai.humanDecision')}</span>
                  </div>
                  <div className="space-y-2">
                    {result.suggestions.map((suggestion) => {
                      const state_ = handled[suggestion.id]
                      return (
                        <div key={suggestion.id} className="rounded-lg border border-ink-600/60 bg-ink-850/40 p-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[11.5px] font-medium text-mist-100">{loc(suggestion.title)}</div>
                              <div className="mt-0.5 text-[11px] leading-relaxed text-mist-400">{loc(suggestion.rationale)}</div>
                            </div>
                            <Badge tone={suggestion.kind === 'risk' ? 'rose' : 'cyan'}>{t(`status.priority.${suggestion.priority}`)}</Badge>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            {state_ ? (
                              <Badge tone={state_ === 'accepted' ? 'emerald' : 'neutral'} dot>
                                {state_ === 'accepted' ? t('ai.runAccepted') : t('ai.dismissed')}
                              </Badge>
                            ) : (
                              <>
                                <Button size="sm" variant="primary" icon={Check} onClick={() => accept(suggestion)}>{t('ai.accept')}</Button>
                                <Button size="sm" variant="ghost" icon={X} onClick={() => dismiss(suggestion)}>{t('ai.dismiss')}</Button>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">{t('ai.sourcesUsed')}</div>
                    <ul className="space-y-1">
                      {result.sources.map((source, index) => (
                        <li key={index} className="flex items-center gap-1.5 text-[11px] text-mist-400">
                          <ArrowRight className="size-3 text-mist-600" />
                          <span className="truncate">{loc(source.label)}</span>
                          <Badge tone="neutral" className="px-1 text-[8px] uppercase">{sourceBadgeLabel(source.type, t)}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <InfoNote tone="amber" icon={ShieldCheck}>{t('ai.disclaimer')}</InfoNote>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <InfoNote tone="neutral" icon={Bot}>{t('ai.humanReview')} — {t('ai.humanReviewDesc')}</InfoNote>
    </div>
  )
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink-600/60 bg-ink-850/40 px-1.5 py-1.5">
      <div className="text-[8px] uppercase tracking-wider text-mist-600">{label}</div>
      <div className="text-[12.5px] font-semibold text-mist-100 tnum">{value}</div>
    </div>
  )
}

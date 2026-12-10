import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDot,
  ClipboardList,
  FileText,
  Flag,
  GitBranch,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { phaseDetails, phaseSequence } from '@/data/seed/lifecycle'
import { mandatesForProject, useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Avatar,
  Badge,
  Card,
  CardHeader,
  EmptyState,
  InfoNote,
  Progress,
  StatusBadge,
} from '@/components/ui'
import type { ProjectPhase } from '@/data/types'
import { cn, countLabel } from '@/lib/utils'

/** Compact or full stage tracker reused by the project overview and lifecycle tab. */
export function PhaseTrack({ phase, compact = false }: { phase: ProjectPhase; compact?: boolean }) {
  const { t } = useT()
  const currentIndex = Math.max(0, phaseSequence.indexOf(phase))
  return (
    <div className={cn('flex items-stretch gap-1', compact ? 'gap-0.5' : 'gap-1.5')}>
      {phaseSequence.map((stage, index) => {
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming'
        return (
          <div key={stage} className="flex min-w-0 flex-1 items-center gap-1">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.035 }}
              className={cn(
                'min-w-0 flex-1 rounded-md border px-1.5 py-1.5 text-center transition-colors',
                compact ? 'px-1 py-1' : 'px-1.5 py-2',
                state === 'current'
                  ? 'border-cyan-400/45 bg-cyan-400/10 shadow-[0_0_18px_-8px_rgba(34,211,238,0.9)]'
                  : state === 'done'
                    ? 'border-emerald-400/20 bg-emerald-400/[0.06]'
                    : 'border-ink-600/50 bg-ink-800/30',
              )}
              title={t(`lifecycle.phase.${stage}`)}
            >
              <div className="flex items-center justify-center gap-1">
                <span className={cn(
                  'size-1.5 shrink-0 rounded-full',
                  state === 'current' ? 'animate-pulse bg-cyan-300' : state === 'done' ? 'bg-emerald-400' : 'bg-ink-500',
                )} />
                {!compact ? <span className="text-[8.5px] uppercase tracking-wide text-mist-600">{index + 1}</span> : null}
              </div>
              {!compact ? (
                <div className={cn(
                  'mt-1 truncate text-[9.5px] leading-tight',
                  state === 'current' ? 'font-medium text-cyan-100' : state === 'done' ? 'text-emerald-200/80' : 'text-mist-600',
                )}>
                  {t(`status.phase.${stage}`)}
                </div>
              ) : null}
            </motion.div>
            {index < phaseSequence.length - 1 ? (
              <span className={cn('h-px w-1.5 shrink-0', state === 'done' ? 'bg-emerald-400/40' : 'bg-ink-600/70')} />
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export function LifecycleBoard({ projectId }: { projectId: string }) {
  const { state } = useApp()
  const { t, loc, fmt } = useT()
  const project = state.projects.find((p) => p.id === projectId)
  if (!project) return null

  const currentIndex = Math.max(0, phaseSequence.indexOf(project.phase))
  const current = phaseDetails[project.phase]
  const mandates = mandatesForProject(state, projectId)
  const stakeholders = state.stakeholders.filter((s) => s.projectIds.includes(projectId))
  const tasks = state.tasks.filter((task) => task.projectId === projectId)
  const milestones = state.milestones.filter((m) => m.projectId === projectId).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const documents = state.documents.filter((d) => d.projectId === projectId)
  const dependencies = tasks.filter((task) => task.dependsOn)
  const openActions = state.actions.filter((a) => a.projectId === projectId && a.status !== 'done')

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <CardHeader
          title={t('lifecycle.title')}
          description={t('lifecycle.description')}
          icon={GitBranch}
          action={<Badge tone="cyan">{t('lifecycle.stageNumber', { n: currentIndex + 1, total: phaseSequence.length })}</Badge>}
        />
        <div className="mt-4">
          <PhaseTrack phase={project.phase} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-md border border-cyan-400/30 bg-cyan-400/10 text-cyan-200">
              <CircleDot className="size-3.5" />
            </span>
            <div>
              <div className="text-[9.5px] uppercase tracking-wider text-mist-600">{t('lifecycle.currentStage')}</div>
              <div className="text-[13px] font-semibold text-mist-100">{t(`lifecycle.phase.${project.phase}`)}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Progress value={project.progress} tone={project.health === 'at-risk' ? 'rose' : project.health === 'attention' ? 'amber' : 'emerald'} className="w-24" />
            <span className="text-[10px] text-mist-500 tnum">{project.progress}%</span>
          </div>
        </div>
        {currentIndex < phaseSequence.length - 1 ? (
          <div className="mt-3 rounded-lg border border-cyan-400/20 bg-cyan-400/[0.05] p-3 text-[11.5px] leading-relaxed text-mist-300">
            <span className="font-medium text-cyan-100">{t('lifecycle.currentNote')} </span>
            {loc(current.summary)}
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-4">
          <CardHeader title={t('lifecycle.summary')} description={t('lifecycle.phaseTitle')} icon={ClipboardList} />
          <p className="mt-3 text-[12px] leading-relaxed text-mist-300">{loc(current.summary)}</p>
          <div className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[0.05] p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-wider text-amber-200/90">
              <ShieldCheck className="size-3" /> {t('lifecycle.gate')}
            </div>
            <p className="text-[11.5px] leading-relaxed text-mist-300">{loc(current.gate)}</p>
          </div>
          <div className="mt-3">
            <div className="mb-1.5 text-[9.5px] font-semibold uppercase tracking-wider text-mist-500">{t('lifecycle.deliverables')}</div>
            <div className="flex flex-wrap gap-1.5">
              {current.deliverables.map((item, index) => <Badge key={index} tone="neutral">{loc(item)}</Badge>)}
            </div>
          </div>
          <p className="mt-3 text-[10.5px] text-mist-500">{t('lifecycle.responsible')}: <span className="text-mist-300">{loc(current.responsible)}</span></p>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('lifecycle.responsibilities')} description={t('lifecycle.responsibilitiesDesc')} icon={Users} />
          <div className="mt-3 space-y-2">
            {stakeholders.length === 0 ? (
              <EmptyState icon={Users} title={t('lifecycle.noStakeholders')} className="py-8" />
            ) : (
              stakeholders.slice(0, 7).map((stakeholder) => {
                const counterpart = state.users.find((u) => u.id === stakeholder.linkedUserId)
                const pending = openActions.filter((a) => a.stakeholderId === stakeholder.id || a.ownerId === stakeholder.linkedUserId)
                return (
                  <div key={stakeholder.id} className="rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5">
                    <div className="flex items-center gap-2">
                      <Avatar name={stakeholder.name} size="xs" tone="#22D3EE" />
                      <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-mist-200">{stakeholder.name}</span>
                      <Badge tone="neutral" className="shrink-0 text-[9px]">{t(`stakeholderType.${stakeholder.type}`)}</Badge>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-snug text-mist-400">{loc(stakeholder.responsibilities[0] ?? stakeholder.role)}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[9.5px] text-mist-600">
                      {counterpart ? <span>{t('stakeholders.synapseCounterpart')}: <span className="text-mist-400">{counterpart.name}</span></span> : null}
                      {pending.length ? <Badge tone="amber" className="text-[9px]">{countLabel(t, pending.length, 'stakeholders.actionCountOne', 'stakeholders.actionCountMany')}</Badge> : null}
                    </div>
                  </div>
                )
              })
            )}
          </div>
          <Link to={`/projects/${projectId}?tab=stakeholders`} className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-cyan-300 hover:text-cyan-200">
            {t('common.viewAll')} <ArrowUpRight className="size-3" />
          </Link>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('lifecycle.dependencies')} description={t('lifecycle.dependenciesDesc')} icon={GitBranch} />
          <div className="mt-3 space-y-2">
            {dependencies.length === 0 ? (
              <EmptyState icon={GitBranch} title={t('lifecycle.noDependencies')} className="py-8" />
            ) : (
              dependencies.map((task) => {
                const predecessor = state.tasks.find((item) => item.id === task.dependsOn)
                const milestone = milestones.find((m) => m.id === task.milestoneId)
                const owner = state.users.find((u) => u.id === task.ownerId)
                return (
                  <div key={task.id} className="rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5">
                    <div className="flex items-start gap-2">
                      <span className={cn('mt-1 size-1.5 shrink-0 rounded-full', task.status === 'blocked' ? 'bg-rose-400' : task.status === 'done' ? 'bg-emerald-400' : 'bg-cyan-400')} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] font-medium text-mist-200">{loc(task.title)}</div>
                        <div className="mt-0.5 text-[10px] text-mist-500">{t('lifecycle.blockedBy', { name: predecessor ? loc(predecessor.title) : task.dependsOn ?? '—' })}</div>
                      </div>
                      <StatusBadge status={task.status} group="task" label={t(`status.task.${task.status}`)} className="shrink-0 text-[9px]" />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-3.5 text-[9.5px] text-mist-600">
                      {milestone ? <span className="inline-flex items-center gap-1"><Flag className="size-2.5" /> {loc(milestone.name)}</span> : null}
                      {owner ? <span>{owner.name}</span> : null}
                      <span>{fmt.dateShort(task.dueDate)}</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
          <Link to={`/projects/${projectId}?tab=planning`} className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-cyan-300 hover:text-cyan-200">
            {t('lifecycle.milestonesLink')} <ArrowUpRight className="size-3" />
          </Link>
        </Card>
      </div>

      <Card className="p-4">
        <CardHeader title={t('lifecycle.assignedDocuments')} description={t('documents.description')} icon={FileText} />
        <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {documents.length === 0 ? (
            <EmptyState icon={FileText} title={t('mandate.noDeliverables')} className="py-8 md:col-span-2 xl:col-span-3" />
          ) : (
            documents.map((document) => (
              <Link key={document.id} to={`/projects/${projectId}?tab=documents`} className="group flex items-start gap-2 rounded-lg border border-ink-600/50 bg-ink-800/35 p-2.5 transition-colors hover:border-cyan-400/30">
                <FileText className="mt-0.5 size-3.5 shrink-0 text-mist-600" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] text-mist-200 group-hover:text-cyan-200">{loc(document.title)}</span>
                  <span className="mt-0.5 block text-[9.5px] text-mist-500">{t(`docCategory.${document.category}`)} · {document.version}</span>
                </span>
                <Badge tone={document.status === 'in-review' ? 'amber' : document.status === 'approved' ? 'emerald' : 'neutral'} className="shrink-0 text-[9px]">{t(`status.document.${document.status}`)}</Badge>
              </Link>
            ))
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink-600/60 pt-3">
          <span className="text-[10.5px] text-mist-500">{t('common.showing', { n: documents.length, total: documents.length })}</span>
          <Link to={`/projects/${projectId}?tab=documents`} className="inline-flex items-center gap-1 text-[10.5px] text-cyan-300 hover:text-cyan-200">{t('lifecycle.viewDocuments')} <ArrowUpRight className="size-3" /></Link>
        </div>
      </Card>

      <InfoNote tone="neutral" icon={CheckCircle2}>{t('lifecycle.timelineNote')}</InfoNote>
      {mandates.length ? (
        <div className="flex flex-wrap gap-1.5 text-[10px] text-mist-500">
          {mandates.map((mandate) => (
            <Link key={mandate.id} to={`/mandates/${mandate.id}`} className="inline-flex items-center gap-1 rounded-md border border-ink-500/60 px-2 py-1 hover:border-cyan-400/40 hover:text-cyan-200">
              {mandate.code} <ArrowUpRight className="size-2.5" />
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  )
}

import { useMemo, useState } from 'react'
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Flag,
  ListChecks,
  Plus,
  Timer,
  UserRound,
} from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  InfoNote,
  Input,
  Modal,
  Progress,
  Select,
  StatusBadge,
  priorityTone,
} from '@/components/ui'
import { cn, todayIso } from '@/lib/utils'
import type { Priority, TaskStatus } from '@/data/types'

export function PlanningBoard({ projectId }: { projectId: string }) {
  const { state, dispatch, toast } = useApp()
  const { t, loc, fmt } = useT()
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')
  const [createOpen, setCreateOpen] = useState(false)

  const project = state.projects.find((p) => p.id === projectId)
  const milestones = state.milestones
    .filter((milestone) => milestone.projectId === projectId)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const tasks = state.tasks.filter((task) => task.projectId === projectId)
  const members = state.users.filter((user) => user.organizationId === state.organizationId)
  const today = todayIso()

  const filtered = useMemo(
    () =>
      tasks.filter(
        (task) =>
          (statusFilter === 'all' || task.status === statusFilter) &&
          (assigneeFilter === 'all' || task.ownerId === assigneeFilter),
      ),
    [tasks, statusFilter, assigneeFilter],
  )

  const overdue = tasks.filter((task) => task.status !== 'done' && task.dueDate < today).length
  const completed = tasks.filter((task) => task.status === 'done').length

  const updateStatus = (id: string, status: TaskStatus) => {
    dispatch({ type: 'task-status', id, status })
    toast(t('planning.taskUpdated'), 'success')
  }

  const updateAssignee = (id: string, ownerId: string, name: string) => {
    dispatch({ type: 'task-assignee', id, ownerId })
    toast(t('planning.assignedTo', { name }), 'success')
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-3.5">
          <span className="grid size-9 place-items-center rounded-lg border border-ink-500/60 bg-ink-700/40 text-cyan-300"><ListChecks className="size-4" /></span>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-mist-500">{t('planning.tasksTitle')}</div>
            <div className="text-[18px] font-semibold leading-tight text-mist-100 tnum">{tasks.length}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-3.5">
          <span className="grid size-9 place-items-center rounded-lg border border-amber-400/25 bg-amber-400/10 text-amber-200"><Timer className="size-4" /></span>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-mist-500">{t('planning.overdueTasks', { n: overdue })}</div>
            <div className="text-[18px] font-semibold leading-tight text-mist-100 tnum">{overdue}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-3.5">
          <span className="grid size-9 place-items-center rounded-lg border border-emerald-400/25 bg-emerald-400/10 text-emerald-200"><CheckCircle2 className="size-4" /></span>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-mist-500">{t('planning.completedTasks', { n: completed })}</div>
            <div className="text-[18px] font-semibold leading-tight text-mist-100 tnum">{completed}</div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-4">
          <CardHeader
            title={t('planning.milestonesTitle')}
            description={t('planning.milestonesDesc')}
            icon={Flag}
            action={<Badge tone="amber">{t('demo.progressNote')}</Badge>}
          />
          <div className="mt-4 space-y-2.5">
            {milestones.length === 0 ? (
              <EmptyState icon={Flag} title={t('empty.noMilestones')} description={t('empty.noMilestonesDesc')} className="py-6" />
            ) : (
              milestones.map((milestone) => {
                const days = fmt.daysUntil(milestone.dueDate)
                return (
                  <div key={milestone.id} className="flex items-center gap-3 rounded-lg border border-ink-600/50 bg-ink-800/30 px-3 py-2.5">
                    <span className="grid w-11 shrink-0 place-items-center rounded-md border border-ink-500/60 bg-ink-800/70 py-1">
                      <span className="text-[8.5px] uppercase text-mist-500">{fmt.month(milestone.dueDate).split(' ')[0]}</span>
                      <span className="text-[12.5px] font-semibold leading-tight text-mist-200 tnum">{new Date(`${milestone.dueDate}T12:00:00`).getDate()}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[12px] font-medium text-mist-100">{loc(milestone.name)}</span>
                        <StatusBadge status={milestone.status} group="milestone" label={t(`status.milestone.${milestone.status}`)} />
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <Progress value={milestone.progress} height="h-1" tone={milestone.status === 'done' ? 'emerald' : milestone.status === 'late' ? 'rose' : 'cyan'} className="max-w-[220px]" />
                        <span className="text-[9.5px] text-mist-500 tnum">{milestone.progress}%</span>
                      </div>
                    </div>
                    <Badge tone={days < 0 ? 'rose' : days < 30 ? 'amber' : 'neutral'} className="hidden sm:inline-flex">
                      {days < 0 ? t('time.overdueBy', { n: Math.abs(days) }) : t('time.inDays', { n: days })}
                    </Badge>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-ink-600/60 p-4">
          <CardHeader title={t('planning.tasksTitle')} description={t('planning.tasksDesc')} icon={ListChecks} />
          <div className="flex flex-wrap items-center gap-2">
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="h-8 min-w-[125px] text-[11.5px]" aria-label={t('planning.filterStatus')}>
              <option value="all">{t('planning.allStatuses')}</option>
              {(['todo', 'in-progress', 'blocked', 'done'] as TaskStatus[]).map((status) => (
                <option key={status} value={status}>{t(`status.task.${status}`)}</option>
              ))}
            </Select>
            <Select value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)} className="h-8 min-w-[135px] text-[11.5px]" aria-label={t('planning.assignee')}>
              <option value="all">{t('planning.allAssignees')}</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </Select>
            <Button size="sm" variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>{t('planning.newTask')}</Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title={t('planning.noTasks')}
            description={t('planning.noTasksDesc')}
            action={<Button size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>{t('planning.createTask')}</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-ink-700/60 text-[9.5px] uppercase tracking-wider text-mist-500">
                  <th className="px-4 py-2 font-medium">{t('planning.task')}</th>
                  <th className="px-2 py-2 font-medium">{t('planning.milestoneLabel')}</th>
                  <th className="px-2 py-2 font-medium">{t('planning.assignee')}</th>
                  <th className="px-2 py-2 font-medium">{t('planning.due')}</th>
                  <th className="px-2 py-2 font-medium">{t('planning.statusLabel')}</th>
                  <th className="px-4 py-2 font-medium">{t('common.priority')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((task) => {
                  const owner = state.users.find((user) => user.id === task.ownerId)
                  const milestone = milestones.find((item) => item.id === task.milestoneId)
                  const isOverdue = task.status !== 'done' && task.dueDate < today
                  const predecessor = tasks.find((item) => item.id === task.dependsOn)
                  return (
                    <tr key={task.id} className="border-b border-ink-700/40 text-[11.5px] last:border-0 hover:bg-ink-800/30">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className={cn('size-1.5 shrink-0 rounded-full', task.status === 'done' ? 'bg-emerald-400' : task.status === 'blocked' ? 'bg-rose-400' : task.status === 'in-progress' ? 'bg-blue-400' : 'bg-ink-400')} />
                          <span className={cn('font-medium', task.status === 'done' ? 'text-mist-500 line-through' : 'text-mist-100')}>{loc(task.title)}</span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 pl-3.5 text-[9.5px] text-mist-600">
                          <span>{loc(task.category)}</span>
                          {task.dependsOn ? <><span>·</span><span>{t('planning.blockedBy', { name: predecessor ? loc(predecessor.title) : task.dependsOn })}</span></> : null}
                        </div>
                      </td>
                      <td className="max-w-[170px] px-2 py-2.5">
                        <span className="line-clamp-2 text-[10.5px] text-mist-400">{milestone ? loc(milestone.name) : t('planning.noMilestone')}</span>
                      </td>
                      <td className="px-2 py-2.5">
                        <div className="flex items-center gap-1.5">
                          {owner ? <Avatar name={owner.name} tone={owner.tone} size="xs" /> : null}
                          <Select
                            value={task.ownerId}
                            onChange={(event) => {
                              const next = state.users.find((user) => user.id === event.target.value)
                              if (next) updateAssignee(task.id, next.id, next.name)
                            }}
                            className="h-7 min-w-[110px] max-w-[140px] border-transparent bg-transparent px-1 text-[10.5px]"
                            aria-label={t('planning.assignee')}
                          >
                            {members.map((member) => (
                              <option key={member.id} value={member.id}>{member.name}</option>
                            ))}
                          </Select>
                        </div>
                      </td>
                      <td className={cn('px-2 py-2.5 text-[10.5px]', isOverdue ? 'text-rose-300' : 'text-mist-400')}>{fmt.date(task.dueDate)}</td>
                      <td className="px-2 py-2.5">
                        <Select
                          value={task.status}
                          onChange={(event) => updateStatus(task.id, event.target.value as TaskStatus)}
                          className="h-7 min-w-[112px] border-transparent bg-transparent px-1 text-[10.5px]"
                          aria-label={t('planning.statusLabel')}
                        >
                          {(['todo', 'in-progress', 'blocked', 'done'] as TaskStatus[]).map((status) => (
                            <option key={status} value={status}>{t(`status.task.${status}`)}</option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge tone={priorityTone[task.priority]} className="hidden sm:inline-flex">{t(`status.priority.${task.priority}`)}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-700/60 px-4 py-2 text-[9.5px] text-mist-600">
          <span>{t('common.showing', { n: filtered.length, total: tasks.length })}</span>
          <span className="flex items-center gap-1.5"><UserRound className="size-3" /> {t('planning.tasksDesc')}</span>
        </div>
      </Card>

      <InfoNote tone="neutral" icon={CalendarClock}>
        {t('planning.timelineDesc')} · {t('demo.progressNote')}
      </InfoNote>

      <CreateTaskDialog open={createOpen} onClose={() => setCreateOpen(false)} projectId={projectId} milestones={milestones.map((m) => ({ id: m.id, name: loc(m.name) }))} />
      {project ? <p className="sr-only">{project.name}</p> : null}
    </div>
  )
}

function CreateTaskDialog({
  open,
  onClose,
  projectId,
  milestones,
}: {
  open: boolean
  onClose: () => void
  projectId: string
  milestones: { id: string; name: string }[]
}) {
  const { state, dispatch, toast } = useApp()
  const { t } = useT()
  const members = state.users.filter((user) => user.organizationId === state.organizationId)
  const [title, setTitle] = useState('')
  const [milestoneId, setMilestoneId] = useState(milestones[0]?.id ?? '')
  const [ownerId, setOwnerId] = useState(members[0]?.id ?? '')
  const [dueDate, setDueDate] = useState(todayIso())
  const [priority, setPriority] = useState<Priority>('medium')

  const submit = () => {
    if (!title.trim()) return
    dispatch({
      type: 'task-create',
      input: { projectId, milestoneId: milestoneId || 'none', title: title.trim(), ownerId, dueDate, priority },
    })
    toast(t('planning.taskCreated'), 'success')
    setTitle('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('planning.createTask')}
      subtitle={t('planning.formHint')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" icon={Plus} disabled={!title.trim()} onClick={submit}>{t('planning.createTask')}</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label={t('planning.taskTitle')} required>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t('planning.taskTitlePlaceholder')} autoFocus />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('planning.milestoneLabel')}>
            <Select value={milestoneId} onChange={(event) => setMilestoneId(event.target.value)}>
              {milestones.length === 0 ? <option value="">{t('planning.noMilestone')}</option> : null}
              {milestones.map((milestone) => (
                <option key={milestone.id} value={milestone.id}>{milestone.name}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('planning.taskOwner')}>
            <Select value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
              {members.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('common.dueDate')}>
            <Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </Field>
          <Field label={t('planning.taskPriority')}>
            <Select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
              {(['low', 'medium', 'high', 'critical'] as Priority[]).map((item) => (
                <option key={item} value={item}>{t(`status.priority.${item}`)}</option>
              ))}
            </Select>
          </Field>
        </div>
        <InfoNote tone="violet" icon={Circle}>{t('registers.formHint')}</InfoNote>
      </div>
    </Modal>
  )
}

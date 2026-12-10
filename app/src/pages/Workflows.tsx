import { ListChecks } from 'lucide-react'
import { SectionHeader } from '@/components/ui'
import { WorkflowBoard } from '@/features/WorkflowBoard'
import { useT } from '@/i18n'
import { useApp } from '@/state/AppState'

export function WorkflowsPage() {
  const { state } = useApp()
  const { t } = useT()
  const organization = state.organizations.find((org) => org.id === state.organizationId)

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><ListChecks className="size-3.5" /> {organization?.name}</>}
        title={t('nav.workflows')}
        description={t('workflows.description')}
      />
      <WorkflowBoard />
    </div>
  )
}

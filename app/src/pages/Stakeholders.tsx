import { Users } from 'lucide-react'
import { SectionHeader } from '@/components/ui'
import { StakeholderDirectory } from '@/features/StakeholderDirectory'
import { useT } from '@/i18n'
import { useApp } from '@/state/AppState'

export function StakeholdersPage() {
  const { state } = useApp()
  const { t } = useT()
  const organization = state.organizations.find((org) => org.id === state.organizationId)

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Users className="size-3.5" /> {organization?.name}</>}
        title={t('stakeholders.title')}
        description={t('stakeholders.description')}
      />
      <StakeholderDirectory />
    </div>
  )
}

import { FileText } from 'lucide-react'
import { SectionHeader } from '@/components/ui'
import { DocumentLibrary } from '@/features/DocumentLibrary'
import { useT } from '@/i18n'
import { useApp } from '@/state/AppState'

export function DocumentsPage() {
  const { state } = useApp()
  const { t } = useT()
  const organization = state.organizations.find((org) => org.id === state.organizationId)

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><FileText className="size-3.5" /> {organization?.name}</>}
        title={t('documents.title')}
        description={t('documents.description')}
      />
      <DocumentLibrary />
    </div>
  )
}

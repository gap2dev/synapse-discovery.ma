import { Link } from 'react-router-dom'
import { Compass, LayoutDashboard } from 'lucide-react'
import { Button, Card, EmptyState } from '@/components/ui'
import { useT } from '@/i18n'

export function NotFoundPage() {
  const { t } = useT()
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center">
      <Card className="w-full">
        <EmptyState
          icon={Compass}
          title={t('notFound.title')}
          description={t('notFound.desc')}
          action={
            <Link to="/executive">
              <Button icon={LayoutDashboard}>{t('notFound.back')}</Button>
            </Link>
          }
        />
      </Card>
    </div>
  )
}

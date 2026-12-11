import { useState } from 'react'
import { AlertTriangle, BookOpen, FileText, Languages, RotateCcw, Settings2, ShieldCheck, Sparkles } from 'lucide-react'
import { useApp } from '@/state/AppState'
import { useT } from '@/i18n'
import { ThemeSwitcher } from '@/components/Theme'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  InfoNote,
  Modal,
  SectionHeader,
  Select,
  Toggle,
} from '@/components/ui'
import type { Lang } from '@/data/types'

export function SettingsPage() {
  const { state, dispatch, toast, resetDemo } = useApp()
  const { t } = useT()
  const [resetOpen, setResetOpen] = useState(false)

  const setLanguage = (lang: Lang) => {
    dispatch({ type: 'lang', lang })
    toast(t('settings.saved'), 'success')
  }

  const patch = (value: Partial<typeof state.settings>) => {
    dispatch({ type: 'settings', patch: value })
    toast(t('settings.saved'), 'success')
  }

  return (
    <div className="space-y-4 animate-in-soft">
      <SectionHeader
        eyebrow={<><Settings2 className="size-3.5" /> {t('settings.preferences')}</>}
        title={t('settings.title')}
        description={t('settings.description')}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-4">
          <CardHeader title={t('settings.language')} description={t('settings.languageDesc')} icon={Languages} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(['en', 'fr'] as Lang[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  state.lang === lang ? 'border-cyan-400/35 bg-cyan-400/[0.07]' : 'border-ink-600/60 hover:border-ink-500 hover:bg-ink-800/50'
                }`}
              >
                <div>
                  <div className={`text-[12.5px] font-medium ${state.lang === lang ? 'text-cyan-100' : 'text-mist-200'}`}>{lang === 'en' ? 'English' : 'Français'}</div>
                  <div className="text-[10px] text-mist-500">{lang === 'en' ? 'English (UK)' : 'Français (MA)'}</div>
                </div>
                <span className={`grid size-6 place-items-center rounded-full text-[10px] font-semibold ${state.lang === lang ? 'bg-cyan-400/20 text-cyan-100' : 'bg-ink-700 text-mist-500'}`}>{lang.toUpperCase()}</span>
              </button>
            ))}
          </div>
          <div className="mt-3">
            <Field label={t('settings.weekStart')}>
              <Select value={state.settings.weekStart} onChange={(event) => patch({ weekStart: event.target.value as 'monday' | 'sunday' })}>
                <option value="monday">{t('organization.monday')}</option>
                <option value="sunday">{t('organization.sunday')}</option>
              </Select>
            </Field>
          </div>
          <div className="mt-4 border-t border-ink-700/60 pt-3">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-mist-500">{t('settings.theme')}</div>
            <ThemeSwitcher />
            <p className="mt-2 text-[11px] leading-snug text-mist-500">{t('settings.themeDesc')}</p>
          </div>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('settings.notifications')} description={t('organization.settingsDesc')} icon={ShieldCheck} />
          <div className="mt-2 divide-y divide-ink-700/60">
            <Toggle checked={state.settings.notificationsEmail} onChange={(value) => patch({ notificationsEmail: value })} label={t('organization.notifEmail')} description={t('settings.notifEmailDesc')} />
            <Toggle checked={state.settings.notificationsApprovals} onChange={(value) => patch({ notificationsApprovals: value })} label={t('organization.notifApprovals')} description={t('settings.notifApprovalsDesc')} />
            <Toggle checked={state.settings.notificationsWeekly} onChange={(value) => patch({ notificationsWeekly: value })} label={t('organization.notifWeekly')} description={t('settings.notifWeeklyDesc')} />
            <Toggle checked={state.settings.notificationsFieldReports} onChange={(value) => patch({ notificationsFieldReports: value })} label={t('organization.notifFieldReports')} description={t('settings.notifFieldReportsDesc')} />
            <Toggle checked={state.settings.notificationsVerifications} onChange={(value) => patch({ notificationsVerifications: value })} label={t('organization.notifVerifications')} description={t('settings.notifVerificationsDesc')} />
            <Toggle checked={state.settings.notificationsPayments} onChange={(value) => patch({ notificationsPayments: value })} label={t('organization.notifPayments')} description={t('settings.notifPaymentsDesc')} />
            <Toggle checked={state.settings.notificationsReminders} onChange={(value) => patch({ notificationsReminders: value })} label={t('organization.notifReminders')} description={t('settings.notifRemindersDesc')} />
            <Toggle checked={state.settings.notificationsEscalations} onChange={(value) => patch({ notificationsEscalations: value })} label={t('organization.notifEscalations')} description={t('settings.notifEscalationsDesc')} />
            <Toggle checked={state.settings.notificationsObjectives} onChange={(value) => patch({ notificationsObjectives: value })} label={t('settings.notifObjectives')} description={t('settings.notifObjectivesDesc')} />
            <Toggle checked={state.settings.notificationsModifications} onChange={(value) => patch({ notificationsModifications: value })} label={t('settings.notifModifications')} description={t('settings.notifModificationsDesc')} />
          </div>
          <InfoNote tone="neutral" icon={ShieldCheck} className="mt-2">{t('settings.storedLocally')}</InfoNote>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('settings.demoSection')} description={t('settings.resetDesc')} icon={RotateCcw} />
          <div className="mt-3 space-y-2">
            <InfoNote tone="amber" icon={AlertTriangle}>{t('settings.resetWarning')}</InfoNote>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="danger" icon={RotateCcw} onClick={() => setResetOpen(true)}>{t('settings.resetButton')}</Button>
              <Badge tone="neutral">{t('demo.demo')}</Badge>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <CardHeader title={t('settings.about')} description={t('settings.aboutDesc')} icon={Sparkles} />
          <div className="mt-3 space-y-1.5 text-[11.5px] text-mist-400">
            <Line label={t('settings.version')} value="1.0.0" />
            <Line label={t('admin.environment')} value={t('demo.demo')} />
            <Line label={t('admin.notifications')} value={t('admin.notAvailable')} />
            <Line label={t('admin.modelProvider')} value={t('admin.notConnected')} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" icon={BookOpen} onClick={() => toast(t('settings.openDocs'), 'default')}>{t('settings.docs')}</Button>
            <Button size="sm" variant="ghost" icon={FileText} onClick={() => window.print()}>{t('reports.print')}</Button>
          </div>
          <p className="mt-3 text-[9.5px] leading-relaxed text-mist-600">{t('settings.sourceNote')}</p>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <InfoNote tone="violet" icon={ShieldCheck}>{t('settings.dataSection')} — {t('settings.storedLocally')}</InfoNote>
        <InfoNote tone="neutral" icon={ShieldCheck}>{t('settings.noAnalytics')}</InfoNote>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t('settings.resetConfirm')}
        subtitle={t('settings.resetWarning')}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>{t('common.cancel')}</Button>
            <Button
              variant="danger"
              icon={RotateCcw}
              onClick={() => {
                resetDemo()
                setResetOpen(false)
                toast(t('settings.resetDone'), 'success')
              }}
            >
              {t('settings.resetButton')}
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-[12px] leading-relaxed text-mist-400">
          <p>{t('settings.resetConfirmDesc')}</p>
          <InfoNote tone="rose" icon={AlertTriangle}>{t('settings.resetWarning')}</InfoNote>
        </div>
      </Modal>
    </div>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-ink-700/50 py-1 last:border-0">
      <span className="text-mist-500">{label}</span>
      <span className="font-medium text-mist-300">{value}</span>
    </div>
  )
}

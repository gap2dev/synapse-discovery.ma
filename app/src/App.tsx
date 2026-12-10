import { AnimatePresence } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from '@/components/Layout'
import { PageTransition } from '@/components/Animated'
import { ToastViewport } from '@/components/ui'
import { ExecutivePage } from '@/pages/Executive'
import { PortfolioPage } from '@/pages/Portfolio'
import { ClientsPage, ClientProfilePage } from '@/pages/Clients'
import { MandatesPage, MandateProfilePage } from '@/pages/Mandates'
import { ProjectPage } from '@/pages/Project'
import { DocumentsPage } from '@/pages/Documents'
import { StakeholdersPage } from '@/pages/Stakeholders'
import { WorkflowsPage } from '@/pages/Workflows'
import { ApprovalsPage } from '@/pages/Approvals'
import { AIWorkspacePage } from '@/pages/AIWorkspace'
import { AutomationPage } from '@/pages/Automation'
import { ReportsPage } from '@/pages/Reports'
import { OrganizationPage } from '@/pages/Organization'
import { AdministrationPage } from '@/pages/Administration'
import { SettingsPage } from '@/pages/Settings'
import { FieldWorkspacePage } from '@/pages/FieldWorkspace'
import { ParticipantsPage } from '@/pages/Participants'
import { FinancePage } from '@/pages/Finance'
import { NotFoundPage } from '@/pages/NotFound'

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition routeKey={location.pathname}>
        <Routes location={location}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/executive" replace />} />
            <Route path="/executive" element={<ExecutivePage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/:clientId" element={<ClientProfilePage />} />
            <Route path="/mandates" element={<MandatesPage />} />
            <Route path="/mandates/:mandateId" element={<MandateProfilePage />} />
            <Route path="/projects/:projectId" element={<ProjectPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/stakeholders" element={<StakeholdersPage />} />
            <Route path="/workflows" element={<WorkflowsPage />} />
            <Route path="/approvals" element={<ApprovalsPage />} />
            <Route path="/field" element={<FieldWorkspacePage />} />
            <Route path="/participants" element={<ParticipantsPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/ai" element={<AIWorkspacePage />} />
            <Route path="/automation" element={<AutomationPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/organization" element={<OrganizationPage />} />
            <Route path="/administration" element={<AdministrationPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </PageTransition>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <>
      <AnimatedRoutes />
      <ToastViewport />
    </>
  )
}

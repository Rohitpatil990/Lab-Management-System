import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppShell } from './components/AppShell'
import LoginPage from './pages/LoginPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import NotFoundPage from './pages/NotFoundPage'
import AdminDashboard from './pages/AdminDashboard'
import LabDashboard from './pages/LabDashboard'
import InventoryPage from './pages/InventoryPage'
import EquipmentPage from './pages/EquipmentPage'
import IssueReturnPage from './pages/IssueReturnPage'
import BudgetPage from './pages/BudgetPage'
import MaintenancePage from './pages/MaintenancePage'
import AlertsPage from './pages/AlertsPage'
import ReportsPage from './pages/ReportsPage'
import StudentPortal from './pages/StudentPortal'
import QRManagementPage from './pages/QRManagementPage'

function HomeRoute() {
  const { currentUser } = useAuth()
  if (!currentUser) return <LoginPage />
  const routes = {
    Admin: '/dashboard/admin',
    'Lab In-Charge': '/dashboard/lab',
    Student: '/student',
    Auditor: '/reports',
  }
  return <Navigate to={routes[currentUser.role]} replace />
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard/admin" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/lab" element={<ProtectedRoute allowedRoles={['Lab In-Charge']}><LabDashboard /></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge']}><InventoryPage /></ProtectedRoute>} />
          <Route path="/equipment" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge', 'Student', 'Auditor']}><EquipmentPage /></ProtectedRoute>} />
          <Route path="/issues" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge']}><IssueReturnPage /></ProtectedRoute>} />
          <Route path="/budgets" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge', 'Auditor']}><BudgetPage /></ProtectedRoute>} />
          <Route path="/maintenance" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge', 'Auditor']}><MaintenancePage /></ProtectedRoute>} />
          <Route path="/alerts" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge', 'Student', 'Auditor']}><AlertsPage /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge', 'Auditor']}><ReportsPage /></ProtectedRoute>} />
          <Route path="/student" element={<ProtectedRoute allowedRoles={['Student']}><StudentPortal /></ProtectedRoute>} />
          <Route path="/qr" element={<ProtectedRoute allowedRoles={['Admin', 'Lab In-Charge']}><QRManagementPage /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster position="top-right" toastOptions={{ style: { background: '#020617', color: '#fff', border: '1px solid rgba(255,255,255,0.08)' } }} />
    </>
  )
}

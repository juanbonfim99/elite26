import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { Toaster } from 'sonner'

// Auth pages
import LoginPage from './pages/auth/login'

// OAuth callback
const OAuthCallback = lazy(() => import('./pages/oauth/callback'))

// Client pages (lazy loaded)
const ClientDashboard = lazy(() => import('./pages/client/dashboard'))
const ClientCalls = lazy(() => import('./pages/client/calls'))
const ClientSchedule = lazy(() => import('./pages/client/schedule'))
const ClientProfile = lazy(() => import('./pages/client/profile'))

// Specialist pages (lazy loaded)
const SpecialistSuspended = lazy(() => import('./pages/specialist/suspended'))
const SpecialistDashboard = lazy(() => import('./pages/specialist/dashboard'))
const SpecialistCalls = lazy(() => import('./pages/specialist/calls'))
const SpecialistClients = lazy(() => import('./pages/specialist/clients'))
const SpecialistClientDetail = lazy(() => import('./pages/specialist/client-detail'))
const SpecialistEvaluations = lazy(() => import('./pages/specialist/evaluations'))
const SpecialistAvailability = lazy(() => import('./pages/specialist/availability'))
const SpecialistSettings = lazy(() => import('./pages/specialist/settings'))
const SpecialistProfile = lazy(() => import('./pages/specialist/profile'))

// Admin pages (lazy loaded)
const AdminDashboard = lazy(() => import('./pages/admin/dashboard'))
const AdminClients = lazy(() => import('./pages/admin/clients'))
const AdminSpecialists = lazy(() => import('./pages/admin/specialists'))
const AdminCalls = lazy(() => import('./pages/admin/calls'))
const AdminMetrics = lazy(() => import('./pages/admin/metrics'))
const SpecialistMetrics = lazy(() => import('./pages/admin/specialist-metrics'))
const AdminProducts = lazy(() => import('./pages/admin/products'))
const AdminSettings = lazy(() => import('./pages/admin/settings'))

// Loading fallback
function LoadingScreen() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
        <p className="text-sm text-muted-foreground">Carregando...</p>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/oauth/callback" element={<OAuthCallback />} />

          {/* Client routes */}
          <Route path="/client" element={<ClientDashboard />} />
          <Route path="/client/calls" element={<ClientCalls />} />
          <Route path="/client/profile" element={<ClientProfile />} />
          <Route path="/client/schedule" element={<ClientSchedule />} />
          
          {/* Shared route - schedule (accessible by both client and specialist) */}
          <Route path="/schedule" element={<ClientSchedule />} />

          {/* Specialist routes */}
          <Route path="/specialist/suspended" element={<SpecialistSuspended />} />
          <Route path="/specialist" element={<SpecialistDashboard />} />
          <Route path="/specialist/calls" element={<SpecialistCalls />} />
          <Route path="/specialist/clients" element={<SpecialistClients />} />
          <Route path="/specialist/clients/:clientId" element={<SpecialistClientDetail />} />
          <Route path="/specialist/evaluations" element={<SpecialistEvaluations />} />
          <Route path="/specialist/availability" element={<SpecialistAvailability />} />
          <Route path="/specialist/settings" element={<SpecialistSettings />} />
          <Route path="/specialist/profile" element={<SpecialistProfile />} />

          {/* Admin routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/clients" element={<AdminClients />} />
          <Route path="/admin/specialists" element={<AdminSpecialists />} />
          <Route path="/admin/calls" element={<AdminCalls />} />
          <Route path="/admin/metrics" element={<AdminMetrics />} />
          <Route path="/admin/metrics/:specialistId" element={<SpecialistMetrics />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/settings" element={<AdminSettings />} />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App

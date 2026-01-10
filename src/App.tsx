import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'

// Auth pages
import LoginPage from './pages/auth/login'

// Client pages (lazy loaded)
const ClientDashboard = lazy(() => import('./pages/client/dashboard'))

// Specialist pages (lazy loaded)
const SpecialistDashboard = lazy(() => import('./pages/specialist/dashboard'))

// Admin pages (lazy loaded)
const AdminDashboard = lazy(() => import('./pages/admin/dashboard'))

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
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Client routes */}
          <Route path="/client" element={<ClientDashboard />} />

          {/* Specialist routes */}
          <Route path="/specialist" element={<SpecialistDashboard />} />

          {/* Admin routes */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App

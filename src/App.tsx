import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './features/auth/ProtectedRoute'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import PlaceholderPage from './pages/PlaceholderPage'
import RequestsPage from './pages/RequestsPage'
import SchedulePage from './pages/SchedulePage'
import TipsPage from './pages/TipsPage'
import WorkerDetailsPage from './pages/WorkerDetailsPage'
import WorkersPage from './pages/WorkersPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* 1. Signed in? → 2. Sidebar shell → 3. Allowed for this role? */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* Owner only. Placeholders get replaced by real pages one by one. */}
            <Route element={<ProtectedRoute roles={['owner']} />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/workers" element={<WorkersPage />} />
              <Route path="/workers/:id" element={<WorkerDetailsPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/tips" element={<TipsPage />} />
              <Route path="/reports" element={<PlaceholderPage title="דוחות" />} />
              <Route path="/menu" element={<PlaceholderPage title="תפריט ומחירים" />} />
              <Route path="/inventory" element={<PlaceholderPage title="מחסן" />} />
              <Route path="/suppliers" element={<PlaceholderPage title="ספקים" />} />
              <Route path="/orders" element={<PlaceholderPage title="הזמנות" />} />
              <Route path="/pitas" element={<PlaceholderPage title="פיתות" />} />
              <Route path="/accountant" element={<PlaceholderPage title="רואה חשבון" />} />
              <Route path="/users" element={<PlaceholderPage title="משתמשים" />} />
              <Route path="/logs" element={<PlaceholderPage title="יומן שינויים" />} />
              <Route path="/settings" element={<PlaceholderPage title="הגדרות" />} />
            </Route>

            {/* Every signed-in role */}
            <Route path="/requests" element={<RequestsPage />} />
          </Route>
        </Route>

        {/* Temporary: until the 404 page exists, unknown addresses go home (or to Login if signed out) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

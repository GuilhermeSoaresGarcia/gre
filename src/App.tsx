import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Navbar } from './components/Navbar'

// Public Pages
import { LandingPage } from './pages/LandingPage'
import { HomePage } from './pages/HomePage'
import { ReviewDetailPage } from './pages/ReviewDetailPage'
import { GamesCatalogPage } from './pages/GamesCatalogPage'
import { GameDetailPage } from './pages/GameDetailPage'
import { ReviewerProfilePage } from './pages/ReviewerProfilePage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'

// Admin Dashboard
import { AdminDashboardPage } from './pages/AdminDashboardPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/reviews" element={<HomePage />} />
            <Route path="/reviews/:id" element={<ReviewDetailPage />} />
            <Route path="/games" element={<GamesCatalogPage />} />
            <Route path="/games/:slug" element={<GameDetailPage />} />
            <Route path="/reviewers/:id" element={<ReviewerProfilePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Protected Admin Routes */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App




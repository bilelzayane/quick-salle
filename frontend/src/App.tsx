import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Home from './pages/home/Home'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/dashboard/Dashboard'
import Rooms from './pages/rooms/Rooms'
import Reservations from './pages/reservations/Reservations'
import ReservationForm from './pages/reservations/ReservationForm'
import Admin from './pages/admin/Admin'
import AdminReservations from './pages/admin/AdminReservations'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/protected-route/ProtectedRoute'

// Route publique vers l'accueil. Si l'utilisateur est connecté, il est redirigé vers le tableau de bord.
function HomeRoute() {
  const { user, token } = useAuth()


  if (user && token) {
    return <Navigate to="/dashboard" replace />
  }

  return <Home />
}

// Routes de l'application. Les pages protégées sont accessibles uniquement quand l'utilisateur est connecté.
function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="rooms/types" element={<Rooms />} />
        <Route path="rooms/equipments" element={<Rooms />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="reservations/nouvelle" element={<ReservationForm />} />
        {user?.role === 'admin' && (
          <>
            <Route path="admin" element={<Admin />} />
            <Route path="admin/reservations" element={<AdminReservations />} />
          </>
        )}
      </Route>
    </Routes>
  )
}

// Point d'entrée principal du frontend React.
function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

export default App

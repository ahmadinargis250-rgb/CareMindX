import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const dashboardPaths = {
  patient: '/dashboard',
  psychologist: '/psychologist/dashboard',
  admin: '/admin/dashboard',
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, status, refreshUser } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <main className="grid min-h-screen place-items-center text-sm text-mute">Checking your secure session…</main>
  }
  if (status === 'error') {
    return (
      <main className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <p className="text-sm text-mute">The authentication service is unavailable.</p>
          <button type="button" onClick={refreshUser} className="mt-4 rounded-full border border-white/15 px-5 py-2 text-sm">Try again</button>
        </div>
      </main>
    )
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={dashboardPaths[user.role] || '/login'} replace />
  }
  if (user.role === 'patient' && user.profileComplete === false && location.pathname !== '/patient/onboarding') {
    return <Navigate to="/patient/onboarding" replace />
  }
  return children
}

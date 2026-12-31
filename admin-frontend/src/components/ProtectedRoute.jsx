import { Navigate, Outlet } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { token, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1f2029]">
        <div className="flex items-center gap-3 text-[#d3d3d3]">
          <Loader2 className="h-5 w-5 animate-spin text-[#ffeba7]" />
          <span className="text-sm font-medium">Checking session...</span>
        </div>
      </div>
    )
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

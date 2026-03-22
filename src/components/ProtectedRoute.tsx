import { Navigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"

export function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole?: string }) {
  const { session, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/auth/login" replace />
  }

  if (requiredRole && profile?.role !== requiredRole) {
    // Redirect to correct dashboard
    if (profile?.role === "volunteer") return <Navigate to="/dashboard/volunteer" replace />
    if (profile?.role === "organization") return <Navigate to="/dashboard/company" replace />
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

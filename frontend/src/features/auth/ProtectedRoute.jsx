import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./useAuth.js";

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060e22]">
        <div className="animate-pulse font-mono text-sm font-semibold text-sky-400">Loading secure environment...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

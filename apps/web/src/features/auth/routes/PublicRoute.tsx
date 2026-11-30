import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";

/** Only accessible when signed out. Redirects authenticated users to /dashboard. */
export function PublicRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";

/** Requires the user to be signed in. Redirects to /signin otherwise, preserving the intended path. */
export function PrivateRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

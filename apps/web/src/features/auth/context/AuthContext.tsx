import { createContext, useContext, useState } from "react";

import { apiClient } from "@/lib/api";
import { queryClient } from "@/lib/query";

interface AuthContextValue {
  isAuthenticated: boolean;
  signIn: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Seed from sessionStorage so a page refresh within a tab keeps the user signed in,
  // while a new tab starts unauthenticated (until the cookie proves them on first request).
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => sessionStorage.getItem("authed") === "1",
  );

  function signIn() {
    sessionStorage.setItem("authed", "1");
    setIsAuthenticated(true);
  }

  async function signOut() {
    try {
      await apiClient.auth.logout();
    } finally {
      // Cached queries belong to this account; don't show them to the next one who signs in.
      queryClient.clear();
      sessionStorage.removeItem("authed");
      setIsAuthenticated(false);
    }
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

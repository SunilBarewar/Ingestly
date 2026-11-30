import { createContext, useContext, useState } from "react";

interface AuthContextValue {
  isAuthenticated: boolean;
  token: string | null;
  signIn: (token: string) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("auth_token"),
  );

  function signIn(newToken: string) {
    localStorage.setItem("auth_token", newToken);
    setToken(newToken);
  }

  function signOut() {
    localStorage.removeItem("auth_token");
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticated: token !== null, token, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

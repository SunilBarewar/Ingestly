import { useAuth } from "@/features/auth/context/AuthContext";

export function DashboardPage() {
  const { signOut } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50">
      <div className="text-center">
        <p className="text-sm text-stone-500">Dashboard — coming soon</p>
        <button
          type="button"
          onClick={signOut}
          className="mt-4 text-sm text-brand-600 hover:text-brand-700 transition-colors cursor-pointer"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/features/auth/context/AuthContext";
import { AuthLayout } from "@/features/auth/components/AuthLayout";

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location })?.from?.pathname ?? "/dashboard";

  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: replace with real API call
    setTimeout(() => {
      signIn("stub-token");
      navigate(from, { replace: true });
    }, 1000);
  }

  return (
    <AuthLayout>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-stone-500">
          Sign in to your Ingestly account
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <Input
          label="Email address"
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          required
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-medium text-stone-700"
            >
              Password
            </label>
          </div>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
            className="h-10 w-full rounded-[var(--radius-md)] border border-stone-200 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-all duration-150 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
          />
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <input
            id="remember"
            type="checkbox"
            className="size-4 rounded border-stone-300 accent-brand-600 cursor-pointer"
          />
          <label
            htmlFor="remember"
            className="text-sm text-stone-500 cursor-pointer select-none"
          >
            Keep me signed in
          </label>
        </div>

        <Button type="submit" loading={loading} className="mt-1 w-full">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-500">
        Don&apos;t have an account?{" "}
        <Link
          to="/signup"
          className="font-medium text-brand-600 hover:text-brand-700 transition-colors"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}

import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1">
        <span className="size-1.5 rounded-full bg-brand-500" />
        <span className="text-xs text-stone-500">Coming soon</span>
      </div>

      <h1 className="max-w-xl text-5xl font-semibold tracking-tight text-stone-900">
        High-throughput event ingestion,{" "}
        <span className="text-brand-600">built for scale</span>
      </h1>

      <p className="mt-5 max-w-md text-base leading-relaxed text-stone-500">
        Collect millions of events through a simple HTTP API. Kafka-powered
        streaming, ClickHouse analytics, designed for production from day one.
      </p>

      <div className="mt-8 flex items-center gap-3">
        <Link
          to="/signup"
          className="inline-flex h-10 items-center rounded-[var(--radius-md)] bg-brand-600 px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          Get started
        </Link>
        <Link
          to="/signin"
          className="inline-flex h-10 items-center rounded-[var(--radius-md)] px-5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
        >
          Sign in →
        </Link>
      </div>
    </div>
  );
}

import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden lg:flex lg:w-[480px] xl:w-[560px] flex-shrink-0 flex-col bg-[#0f0e0d] p-10">
        {/* Dot grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.055) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        {/* Gradient fade at bottom */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-[#0f0e0d] to-transparent" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-brand-600">
            <svg viewBox="0 0 16 16" fill="none" className="size-4">
              <path
                d="M3 8h10M8 3v10"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="8" cy="8" r="3" stroke="white" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="text-base font-semibold tracking-tight text-white">
            Ingestly
          </span>
        </div>

        {/* Bottom copy */}
        <div className="relative z-10 mt-auto">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <span className="size-1.5 rounded-full bg-brand-500" />
            <span className="text-xs text-stone-400">
              High-throughput event ingestion
            </span>
          </div>
          <p className="text-2xl font-medium leading-snug tracking-tight text-white">
            Collect millions of events.
            <br />
            <span className="text-stone-400">Process them in real time.</span>
          </p>
          <p className="mt-5 text-sm leading-relaxed text-stone-500">
            Kafka-powered streaming · ClickHouse analytics ·{" "}
            <br className="hidden xl:block" />
            Built for scale from day one.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 py-12">
        {/* Mobile logo */}
        <div className="mb-10 flex items-center gap-2 lg:hidden">
          <div className="flex size-7 items-center justify-center rounded-lg bg-brand-600">
            <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
              <path
                d="M3 8h10M8 3v10"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="8" cy="8" r="3" stroke="white" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="text-base font-semibold tracking-tight text-stone-900">
            Ingestly
          </span>
        </div>

        <div className="w-full max-w-[360px]">{children}</div>
      </div>
    </div>
  );
}

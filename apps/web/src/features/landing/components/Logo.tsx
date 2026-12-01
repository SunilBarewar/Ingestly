export function Logo({ className = "text-white" }: { className?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-8 items-center justify-center rounded-lg bg-brand-600">
        <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden>
          <path d="M3 8h10M8 3v10" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <circle cx="8" cy="8" r="3" stroke="white" strokeWidth="1.5" />
        </svg>
      </div>
      <span className={`text-base font-semibold tracking-tight ${className}`}>Ingestly</span>
    </div>
  );
}

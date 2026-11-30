import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, id, className = "", ...props }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-sm font-medium text-stone-700"
      >
        {label}
      </label>
      <input
        id={inputId}
        className={[
          "h-10 w-full rounded-[var(--radius-md)] border px-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-all duration-150",
          "bg-white",
          error
            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
            : "border-stone-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15",
          className,
        ].join(" ")}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
      {hint && !error && (
        <p className="text-xs text-stone-400">{hint}</p>
      )}
    </div>
  );
}

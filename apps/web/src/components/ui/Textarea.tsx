import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

interface TextareaProps extends ComponentProps<"textarea"> {
  label: string;
  error?: string;
  hint?: string;
}

export function Textarea({ label, error, hint, id, className, ...props }: TextareaProps) {
  const textareaId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={textareaId} className="text-sm font-medium text-stone-700">
        {label}
      </label>
      <textarea
        id={textareaId}
        className={cn(
          "min-h-20 w-full resize-y rounded-md border bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-all duration-150",
          error
            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
            : "border-stone-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15",
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

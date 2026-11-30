import type { ReactNode } from "react";

interface PageMessageProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

/** Full-page centered message with optional actions (empty, error and not-found states). */
export function PageMessage({ title, description, children }: PageMessageProps) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-24">
      <div className="flex max-w-sm flex-col items-center text-center">
        <h1 className="text-xl font-semibold tracking-tight text-stone-900">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-stone-500">{description}</p>}
        {children && <div className="mt-6 flex items-center gap-2">{children}</div>}
      </div>
    </div>
  );
}

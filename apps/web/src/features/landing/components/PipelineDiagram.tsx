import {
  Boxes,
  Database,
  Inbox,
  LayoutDashboard,
  Server,
  Smartphone,
  TriangleAlert,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type Tone = "brand" | "amber" | "muted";

const TONE = {
  brand: {
    border: "border-brand-500/30",
    icon: "text-brand-400",
    line: "border-brand-500/30",
    dot: "bg-brand-400",
  },
  amber: {
    border: "border-amber-500/30",
    icon: "text-amber-400",
    line: "border-amber-500/40",
    dot: "bg-amber-400",
  },
  muted: {
    border: "border-white/10",
    icon: "text-stone-400",
    line: "border-white/15",
    dot: "bg-stone-400",
  },
} satisfies Record<Tone, Record<string, string>>;

/** Main-flow node. */
function Node({
  icon: Icon,
  title,
  sub,
  tone = "brand",
}: {
  icon: LucideIcon;
  title: string;
  sub: string;
  tone?: Tone;
}) {
  return (
    <div
      className={cn(
        "flex w-full max-w-xs flex-col items-center justify-center rounded-xl border bg-panel-dark-raised px-3 py-4 text-center",
        TONE[tone].border,
        tone === "brand" && "shadow-[0_0_32px_-14px] shadow-brand-500/60",
      )}
    >
      <Icon className={cn("size-5", TONE[tone].icon)} />
      <p className="mt-2 text-sm font-medium text-white">{title}</p>
      <p className="mt-0.5 break-all font-mono text-[10px] text-stone-500">{sub}</p>
    </div>
  );
}

/** Connector between two nodes: a line with a travelling packet and a label centred above it. */
function Connector({ label, delay = 0 }: { label: string; delay?: number }) {
  return (
    <div className="relative flex h-14 w-full items-center justify-center lg:h-auto lg:w-16">
      <div className="relative h-full w-px bg-brand-500/30 lg:h-px lg:w-full">
        <span
          className="packet absolute left-[-2.5px] size-1.5 rounded-full bg-brand-400 opacity-0 [animation:flow-y_2.4s_linear_infinite] lg:left-auto lg:top-[-2.5px] lg:[animation:flow-x_2.4s_linear_infinite]"
          style={{ animationDelay: `${delay}s` }}
        />
      </div>
      <span className="absolute left-[calc(50%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] text-stone-500 lg:left-1/2 lg:top-auto lg:bottom-[calc(50%+8px)] lg:-translate-x-1/2 lg:translate-y-0">
        {label}
      </span>
    </div>
  );
}

/** Side note hanging under a main-flow node (desktop), or a plain row (mobile). */
function Branch({
  icon: Icon,
  title,
  sub,
  tone = "muted",
  className,
}: {
  icon: LucideIcon;
  title: string;
  sub: string;
  tone?: Tone;
  className: string;
}) {
  return (
    <div className={cn("flex w-full flex-col items-center", className)}>
      <div
        className={cn(
          "hidden h-6 w-px border-l lg:block",
          TONE[tone].line,
          tone === "amber" && "border-dashed",
        )}
      />
      <div
        className={cn(
          "flex w-full items-center gap-3 rounded-lg border bg-white/[0.02] px-3 py-2.5 lg:flex-col lg:gap-1 lg:text-center",
          TONE[tone].border,
        )}
      >
        <Icon className={cn("size-4 shrink-0", TONE[tone].icon)} />
        <div>
          <p className="text-xs font-medium text-stone-200">{title}</p>
          <p className="mt-0.5 break-all font-mono text-[10px] leading-snug text-stone-500">
            {sub}
          </p>
        </div>
      </div>
    </div>
  );
}

const COLUMNS = "lg:grid lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr]";

export function PipelineDiagram() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
      {/* Main flow */}
      <div className={cn("flex flex-col items-center lg:items-stretch", COLUMNS)}>
        <Node icon={Smartphone} title="Your app" sub="x-api-key" tone="muted" />
        <Connector label="POST" delay={0} />
        <Node icon={Server} title="Fastify API" sub="validate + enrich" />
        <Connector label="acks=all" delay={0.6} />
        <Node icon={Boxes} title="Kafka" sub="ingestly.events" />
        <Connector label="batches" delay={1.2} />
        <Node icon={Inbox} title="Worker" sub="at-least-once" />
        <Connector label="insert" delay={1.8} />
        <Node icon={Database} title="ClickHouse" sub="ReplacingMergeTree" />
      </div>

      {/* Side notes, each under the node it belongs to */}
      <div
        className={cn(
          "mt-6 flex flex-col gap-2 border-t border-white/10 pt-6 lg:mt-0 lg:gap-0 lg:border-t-0 lg:pt-0",
          COLUMNS,
        )}
      >
        <Branch
          icon={Users}
          title="PostgreSQL"
          sub="accounts, projects, hashed keys"
          className="lg:col-start-3"
        />
        <Branch
          icon={TriangleAlert}
          title="Dead-letter topic"
          sub="ingestly.events.dlq"
          tone="amber"
          className="lg:col-start-7"
        />
        <Branch
          icon={LayoutDashboard}
          title="Dashboard"
          sub="reads stats via the API"
          className="lg:col-start-9"
        />
      </div>
    </div>
  );
}

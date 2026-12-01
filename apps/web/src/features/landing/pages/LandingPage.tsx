import {
  ArrowRight,
  BookOpen,
  Boxes,
  Building2,
  Database,
  Gauge,
  HeartPulse,
  KeyRound,
  LayoutDashboard,
  Layers,
  RefreshCw,
  Rows3,
  ShieldCheck,
  TableProperties,
  TriangleAlert,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { CodeShowcase } from "../components/CodeShowcase";
import { Logo } from "../components/Logo";
import { PipelineDiagram } from "../components/PipelineDiagram";

const CTA_PRIMARY =
  "inline-flex h-11 items-center gap-2 rounded-[var(--radius-md)] bg-brand-600 px-6 text-sm font-medium text-white shadow-lg shadow-brand-600/25 transition-colors hover:bg-brand-500";
const CTA_SECONDARY =
  "inline-flex h-11 items-center gap-2 rounded-[var(--radius-md)] border border-white/15 px-6 text-sm font-medium text-stone-200 transition-colors hover:bg-white/5";

const STATS = [
  { value: "202", label: "returned once Kafka has the event" },
  { value: "100", label: "events per batch request" },
  { value: "acks=all", label: "idempotent producer" },
  { value: "3 stores", label: "Kafka, ClickHouse, PostgreSQL" },
];

const GUARANTEES: { icon: LucideIcon; title: string; body: string; tag: string }[] = [
  {
    icon: ShieldCheck,
    title: "Accepted means durable",
    body: "The producer is idempotent and waits for acks from all in-sync replicas. If Kafka is unreachable the API answers 503 instead of accepting an event it cannot keep.",
    tag: "producer.ts",
  },
  {
    icon: RefreshCw,
    title: "At-least-once, with backoff",
    body: "Offsets are committed only after the ClickHouse insert succeeds. Failures retry with exponential backoff, so a slow database never drops a batch.",
    tag: "consumer.ts",
  },
  {
    icon: TriangleAlert,
    title: "Dead-letter topic",
    body: "A message that can never be processed is parked on ingestly.events.dlq with the reason and its source topic, partition and offset, so it never blocks the partition.",
    tag: "ingestly.events.dlq",
  },
  {
    icon: Layers,
    title: "Ordered per project",
    body: "Messages are keyed so a project's events stay in order on one partition, while one busy project still spreads across partitions.",
    tag: "partition key",
  },
  {
    icon: Rows3,
    title: "Idempotent storage",
    body: "Redelivery is expected, so ClickHouse uses ReplacingMergeTree keyed on event_id. Duplicates collapse during merges, and partitions follow receive time, not client clocks.",
    tag: "ReplacingMergeTree",
  },
  {
    icon: Building2,
    title: "Tenant isolation by design",
    body: "Tenant and project come from the API key, never from the request body. Every query is scoped to them and ownership is checked before any read.",
    tag: "multi-tenant",
  },
];

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Zap,
    title: "Event ingestion API",
    body: "Single and batch endpoints, up to 100 events per request, with strict Zod validation and up to 50 flat properties per event.",
  },
  {
    icon: KeyRound,
    title: "Per-project API keys",
    body: "Generate or rotate keys from the dashboard. Keys are shown once, stored hashed with a pepper, and a rotated key stops working immediately.",
  },
  {
    icon: LayoutDashboard,
    title: "Live dashboard",
    body: "Total events, unique users, events per minute, an events-over-time chart and top events and users, from 1 hour to 30 days.",
  },
  {
    icon: TableProperties,
    title: "Events explorer",
    body: "A filterable table with cursor-based pagination, a raw JSON detail view and optional auto-refresh to watch events land.",
  },
  {
    icon: BookOpen,
    title: "Interactive API docs",
    body: "OpenAPI generated from the same Zod schemas the server validates with, served at /docs, so the docs cannot drift.",
  },
  {
    icon: HeartPulse,
    title: "Real health checks",
    body: "/health for liveness and /health/ready, which actually checks PostgreSQL, ClickHouse and Kafka before reporting ready.",
  },
  {
    icon: Gauge,
    title: "Load tested",
    body: "An autocannon script drives the ingestion API with configurable connections, duration and batch size, so you can measure your own numbers.",
  },
  {
    icon: Database,
    title: "Right store for each job",
    body: "ClickHouse for analytical event data, PostgreSQL with Drizzle for accounts and projects, Kafka in between to absorb spikes.",
  },
];

const STACK: { area: string; items: string[] }[] = [
  { area: "Language", items: ["TypeScript", "Node.js", "pnpm workspaces", "Turborepo"] },
  { area: "API", items: ["Fastify", "Zod", "OpenAPI", "JWT"] },
  { area: "Streaming", items: ["Apache Kafka (KRaft)", "KafkaJS", "Kafka UI"] },
  { area: "Storage", items: ["ClickHouse", "PostgreSQL", "Drizzle ORM"] },
  { area: "Web", items: ["React", "Vite", "Tailwind CSS", "TanStack Query", "Recharts"] },
  { area: "Tooling", items: ["Docker Compose", "oxlint", "oxfmt", "autocannon"] },
];

function SectionHeading({
  eyebrow,
  title,
  body,
  dark,
}: {
  eyebrow: string;
  title: string;
  body: string;
  dark?: boolean;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-brand-500">{eyebrow}</p>
      <h2
        className={`mt-3 text-3xl font-semibold tracking-tight sm:text-4xl ${dark ? "text-white" : "text-stone-900"}`}
      >
        {title}
      </h2>
      <p className={`mt-4 leading-relaxed ${dark ? "text-stone-400" : "text-stone-500"}`}>{body}</p>
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="bg-canvas text-stone-900">
      {/* Nav */}
      <header className="absolute inset-x-0 top-0 z-20">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <div className="flex items-center gap-1 text-sm">
            <a
              href="#architecture"
              className="hidden px-3 py-2 text-stone-400 hover:text-white sm:block"
            >
              Architecture
            </a>
            <a
              href="#reliability"
              className="hidden px-3 py-2 text-stone-400 hover:text-white sm:block"
            >
              Reliability
            </a>
            <a
              href="#features"
              className="hidden px-3 py-2 text-stone-400 hover:text-white sm:block"
            >
              Features
            </a>
            <Link to="/signin" className="px-3 py-2 text-stone-300 hover:text-white">
              Sign in
            </Link>
            <Link
              to="/signup"
              className="ml-1 rounded-[var(--radius-md)] bg-white px-3.5 py-2 font-medium text-stone-900 transition-colors hover:bg-stone-200"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-panel-dark pt-36 pb-20 text-center">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.055) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-[120px]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-panel-dark to-transparent" />

        <div className="relative mx-auto max-w-6xl px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <span className="size-1.5 rounded-full bg-brand-500" />
            <span className="text-xs text-stone-300">
              Kafka · ClickHouse · Fastify · PostgreSQL
            </span>
          </div>

          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Event ingestion that{" "}
            <span className="bg-gradient-to-r from-brand-300 to-brand-500 bg-clip-text text-transparent">
              never drops an accepted event
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-stone-400 sm:text-lg">
            Send events over a simple HTTP API. Ingestly queues them durably in Kafka, writes them
            in batches to ClickHouse, and turns them into live analytics, with the reliability
            patterns of real data infrastructure.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link to="/signup" className={CTA_PRIMARY}>
              Start ingesting <ArrowRight className="size-4" />
            </Link>
            <a href="#architecture" className={CTA_SECONDARY}>
              See how it works
            </a>
          </div>

          <div className="mx-auto mt-16 max-w-5xl">
            <PipelineDiagram />
          </div>

          <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="font-mono text-2xl font-semibold text-white">{s.value}</dt>
                <dd className="mt-1 text-xs leading-snug text-stone-500">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Architecture / API */}
      <section id="architecture" className="bg-panel-dark px-6 pb-24 pt-8">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-brand-500">
              The ingestion path
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              One request in. A durable event out.
            </h2>
            <ol className="mt-8 space-y-6">
              {[
                [
                  "Validate",
                  "Strict schemas reject unknown keys. Tenant and project come from the API key.",
                ],
                [
                  "Enrich and publish",
                  "The API adds the event ID and receive time, then publishes to Kafka and answers 202 Accepted.",
                ],
                [
                  "Batch and store",
                  "The worker consumes in batches and inserts into ClickHouse, retrying with backoff.",
                ],
                [
                  "Query",
                  "The dashboard reads aggregates and raw events straight from ClickHouse.",
                ],
              ].map(([title, body], i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-brand-500/40 font-mono text-xs text-brand-400">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-white">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-stone-400">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <CodeShowcase />
        </div>
      </section>

      {/* Reliability */}
      <section id="reliability" className="bg-panel-dark px-6 pb-28">
        <div className="mx-auto max-w-6xl border-t border-white/10 pt-24">
          <SectionHeading
            dark
            eyebrow="Engineering"
            title="Built around the failure cases"
            body="Most of the work in an ingestion pipeline is deciding what happens when something breaks. These are the decisions Ingestly makes for you."
          />
          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {GUARANTEES.map(({ icon: Icon, title, body, tag }) => (
              <div
                key={title}
                className="group rounded-xl border border-white/10 bg-panel-dark-raised p-6 transition-colors hover:border-brand-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-brand-500/10">
                    <Icon className="size-[18px] text-brand-400" />
                  </div>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-stone-500">
                    {tag}
                  </span>
                </div>
                <h3 className="mt-5 font-medium text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Features"
            title="Everything from the first event to the dashboard"
            body="The ingestion pipeline is only half of it. Ingestly also ships the product around it."
          />
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="bg-panel p-6">
                <Icon className="size-5 text-brand-600" />
                <h3 className="mt-4 font-medium text-stone-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stack */}
      <section className="border-y border-stone-200 bg-panel px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Tech stack"
            title="Boring where it counts, sharp where it matters"
            body="A TypeScript monorepo with shared Zod schemas as the single source of truth for the API, the worker and the web app."
          />
          <div className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {STACK.map(({ area, items }) => (
              <div key={area}>
                <p className="font-mono text-xs uppercase tracking-widest text-stone-400">{area}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-sm text-stone-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-panel-dark px-6 py-24 text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/20 blur-[110px]" />
        <div className="relative mx-auto max-w-xl">
          <Boxes className="mx-auto size-8 text-brand-400" />
          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Send your first event in a minute
          </h2>
          <p className="mt-4 text-stone-400">
            Create an account, generate an API key and watch events land on the dashboard.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/signup" className={CTA_PRIMARY}>
              Get started <ArrowRight className="size-4" />
            </Link>
            <Link to="/signin" className={CTA_SECONDARY}>
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-panel-dark px-6 pb-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <Logo />
          <p className="text-xs text-stone-500">High-throughput event ingestion and analytics.</p>
        </div>
      </footer>
    </div>
  );
}

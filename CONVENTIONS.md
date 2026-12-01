# Ingestly — Project Conventions

## Monorepo Layout

```
apps/
  api/        Fastify REST API
  web/        React SPA
  worker/     Kafka consumer that writes events to ClickHouse
packages/
  shared/     Shared Zod schemas, types, constants, error classes
  db/         Drizzle ORM client, migrations, query helpers (Postgres)
  clickhouse/ ClickHouse client, SQL migrations, event insert helpers
  kafka/      Kafka client, topics, event producer and consumer
```

Packages are referenced as workspace dependencies: `"@ingestly/shared": "workspace:*"`.

---

## Environment Variables

Each app and package that needs env vars owns its own `.env` / `.env.example` at **its own root**, not at the monorepo root.

```
apps/api/.env
apps/api/.env.example
apps/web/.env
apps/web/.env.example
apps/worker/.env
apps/worker/.env.example
packages/db/.env          ← DATABASE_URL for drizzle-kit CLI
packages/db/.env.example
packages/clickhouse/.env  ← CLICKHOUSE_* for the migrate CLI
packages/clickhouse/.env.example
packages/kafka/.env       ← KAFKA_* for the topics CLI
packages/kafka/.env.example
```

`@ingestly/clickhouse` reads `CLICKHOUSE_URL`, `CLICKHOUSE_USER`, `CLICKHOUSE_PASSWORD` and `CLICKHOUSE_DB` straight from `process.env`. `@ingestly/kafka` reads `KAFKA_BROKERS` (comma-separated) and `KAFKA_CLIENT_ID` the same way. The API and the worker validate the variables they use in `src/env.ts` so a bad config fails at startup.

Scripts load env from the local path:

```json
"dev": "tsx watch --env-file=.env src/server.ts"
```

The monorepo root `.env` is **not used** by any app — do not put app-specific vars there.

---

## Shared Package (`@ingestly/shared`)

### Named exports

| Sub-path                       | Contents                                               |
| ------------------------------ | ------------------------------------------------------ |
| `@ingestly/shared`             | Error classes, `HttpStatus`, `ErrorCode`               |
| `@ingestly/shared/schemas`     | All Zod schemas + inferred TypeScript types            |
| `@ingestly/shared/constants`   | `HttpStatus`, `ErrorCode` constants                    |
| `@ingestly/shared/errors`      | `AppError`, `NotFoundError`, `UnauthorizedError`, etc. |
| `@ingestly/shared/environment` | Env parsing helpers                                    |

### Schemas are the single source of truth

All Zod schemas and their inferred TypeScript types live in `packages/shared/src/schemas/`. Neither the API nor the web app redeclares a type that already exists there.

```
packages/shared/src/schemas/
  response.ts   — apiResponse<T>(), paginatedResponse<T>(), AckResponse, PaginationMeta
  auth.ts       — CredentialsBody, AuthData, AuthResponse
  accounts.ts   — AccountData, AccountResponse, UpdateAccountBody
  projects.ts   — ProjectData, ProjectResponse, ProjectListResponse, CreateProjectBody, UpdateProjectBody, ApiKeyData, ApiKeyResponse
  events.ts     — EventBody, BatchEventsBody, IngestedEvent, EventAcceptedResponse, BatchAcceptedResponse, MAX_BATCH_SIZE
  error.ts      — ErrorResponse
  index.ts      — re-exports everything above
```

**Rules:**

- Add a new Zod schema here first, then import it in the app.
- Always export both the schema (`z.ZodType`) and the inferred type (`z.infer<typeof …>`) under the same name.
- Import schemas in the API with `import { … } from "@ingestly/shared/schemas"`.
- Import schemas in the web with `import type { … } from "@ingestly/shared/schemas"` (type-only where possible).

---

## API (`apps/api`)

### Directory structure

```
src/
  server.ts         entry point — builds Fastify instance and starts listening
  app.ts            registers plugins and routes
  env.ts            validated env with Zod
  lib/              pure utilities (jwt, password, api-key, event, time-range)
  plugins/          Fastify plugins (JWT auth, API-key auth, error handler, Scalar docs)
  routes/           one directory per resource
    <resource>/
      index.ts               registers all sub-routes for the resource
      <resource>-schemas.ts  route-local schema helpers (IdParams, security, protectedErrorResponses)
      <verb>-<resource>.ts   one file per route handler
  schemas/
    error.ts        re-exports ErrorResponse from @ingestly/shared/schemas
  utils/
    response.ts     successResponse(), paginatedResponse()
```

### Route handlers

Each route is a `FastifyPluginAsyncZod`:

```ts
export const getAccountRoute: FastifyPluginAsyncZod = async (app) => {
  app.get("/:id", { schema: { … } }, async (request, reply) => {
    // business logic
    return successResponse(reply, HttpStatus.OK, { message: "…", data });
  });
};
```

### Response utility

Always use the helpers in `@/utils/response.ts` — never call `reply.send()` directly in a route handler.

```ts
// Single resource
successResponse(reply, HttpStatus.OK, { message: "Account fetched", data: accountData });

// Paginated list
paginatedResponse(reply, HttpStatus.OK, {
  message: "Accounts fetched",
  data: rows,
  total, // total matching records
  page, // current page (1-based)
  limit, // page size
  // totalPages is computed internally — do NOT pass it
});
```

### Response envelope

All responses follow a fixed shape:

```ts
// Success
{ message: string; data: T }

// Paginated success
{ message: string; data: T[]; meta: { total, page, limit, totalPages } }

// Error (handled by the error-handler plugin)
{ error: string; code: string; message: string; details?: unknown }
```

### Error handling

Throw from `@ingestly/shared/errors`; the error-handler plugin converts them to the correct HTTP status and envelope:

```ts
throw new NotFoundError("Account not found", { code: ErrorCode.NOT_FOUND });
```

### Event ingestion

End clients send events with a **project API key**, not an account JWT. These routes live in `routes/events/`, are registered under `/v1/events` outside the JWT-protected scope, and attach `app.authenticateApiKey` as an `onRequest` hook.

| Method | Path               | Body                      | Response                      |
| ------ | ------------------ | ------------------------- | ----------------------------- |
| POST   | `/v1/events`       | `EventBody`               | 202 `{ eventId, receivedAt }` |
| POST   | `/v1/events/batch` | `BatchEventsBody` (1–100) | 202 `{ accepted, eventIds }`  |

- **Auth:** `x-api-key: sk_<id>_<secret>`. `authenticateApiKey` parses the `apiKeyId`, loads the project (`findProjectByApiKeyId`), verifies the hash with a constant-time compare, then sets `request.projectId` and `request.accountId`. Missing, malformed, unknown and wrong keys all return the same 401.
- **`request.accountId` is shared with the JWT plugin** (it is the tenant for ingestion), so `registerAuth` must be registered before `registerApiKeyAuth`.
- **Client payload:** `event`, `userId` (required), `timestamp` (optional, defaults to receive time), `properties` (optional, flat string/number/boolean/null, max 50 keys). The body schema is strict: a client-sent `eventId`, `tenantId` or `projectId` is rejected with 400.
- **Server-assigned fields:** `buildIngestedEvent` (`lib/event.ts`) adds `eventId`, `tenantId` (the project's account), `projectId` and `receivedAt`, producing an `IngestedEvent`. These never come from the request body.
- **Batches are all-or-nothing:** one invalid event rejects the whole request with a 400 whose `details` point at the event by index (e.g. `body/events/2/userId`).
- **Queueing:** after validation, `publishEvents` (`lib/event.ts`) publishes the events to Kafka and only then returns 202. `eventId` is a server-generated UUID. A batch is one Kafka request.
- **202 means queued, not stored.** The event is durable in Kafka (acks=all) but reaches ClickHouse a moment later, via the worker.
- **Queue failure is a 503:** if Kafka is unreachable or doesn't acknowledge, `publishEvents` throws `ServiceUnavailableError` (code `SERVICE_UNAVAILABLE`). The client was NOT accepted and should retry; the API never answers 202 for an event it failed to queue. A retry after a 503 may create a duplicate, since the retried event gets a new `eventId`.
- Validation errors are 400, matching the global error handler.

### Reading events back

Account-scoped routes under `/projects/:id` that read from ClickHouse. They are JWT-protected like the other project routes.

| Method | Path                      | Query                                         | Response                       |
| ------ | ------------------------- | --------------------------------------------- | ------------------------------ |
| GET    | `/projects/:id/events`    | `range`, `event`, `userId`, `cursor`, `limit` | 200 `{ events, nextCursor }`   |
| GET    | `/projects/:id/dashboard` | `range`                                       | 200 `{ stats, timeseries, … }` |

- **Ownership first.** ClickHouse has no notion of accounts, so each route checks the project belongs to the caller with `findProjectById(accountId, id)` (404 otherwise) and then passes `tenantId` and `projectId` to the helper. Never query ClickHouse for a project without this check.
- **Time ranges.** `range` is one of `1h`, `24h`, `7d`, `30d` (default `24h`). `resolveTimeRange` in `lib/time-range.ts` turns it into a window ending now, and `bucketFor` picks the chart granularity (minute, hour or day). Windows are on `received_at`, not the client's `timestamp`.
- **Events list.** Newest first, paginated with an opaque cursor (`nextCursor` is null on the last page; default 50, max 200). An invalid cursor is a 400.
- **Dashboard.** One response with `stats` (total events, unique users), `timeseries` (`bucket` and `points`, empty buckets zero-filled), `topEvents` and `topUsers` (top 5). It is one endpoint because it is a fixed set of cheap aggregates for one project and range; split a section into its own route only if it gets slow or needs its own filters.
- Schemas for both live in `@ingestly/shared` (`ListEventsQuery`, `DashboardData`, …) so the web app shares the types.

### Path aliases

`@/` maps to `src/` (configured in `tsconfig.json`). Always use `@/` for intra-app imports.

---

## ClickHouse (`packages/clickhouse`)

Holds the events, so it is the analytical store; Postgres keeps metadata (accounts, projects, API keys).

### Rule

**All ClickHouse access happens inside this package.** Other packages import purpose-named helpers (`insertEvents`, `listEvents`, `getStats`, `pingClickHouse`, `runMigrations`, `closeClickHouse`) and never the raw client, which is intentionally not exported. Need a new query? Add a helper here. This mirrors `@ingestly/db`.

### Layout

```
src/
  index.ts        public API
  client.ts       connectClickHouse(): builds a client from CLICKHOUSE_* env vars
  instance.ts     shared lazy client (cached on globalThis) and closeClickHouse()
  events.ts       insertEvents(), listEvents()
  dashboard.ts    getStats(), getTimeseries(), getTopEvents(), getTopUsers()
  health.ts       pingClickHouse()
  migrate.ts      runMigrations(): applies new migrations/*.sql and records them
  migrate-cli.ts  entry point for `pnpm migrate`
migrations/       numbered SQL files, applied in filename order
```

### Running it locally

```
docker compose up -d clickhouse     # HTTP on localhost:8123
pnpm clickhouse:migrate             # from the repo root; applies pending migrations
```

The docker-compose service creates the `CLICKHOUSE_DB` database; the migration runner only creates tables inside it.

### Migrations

- Name files `NNNN_description.sql` (e.g. `0001_create_events.sql`). They run in filename order and each is recorded in the `schema_migrations` table, so re-running is a no-op.
- **One statement per file**: ClickHouse's HTTP interface runs one statement per request.
- Never edit an applied migration; add a new one.
- Don't use `/docker-entrypoint-initdb.d`: it only runs on an empty data volume.

### The `events` table

| Column                                | Notes                                                            |
| ------------------------------------- | ---------------------------------------------------------------- |
| `event_id`, `tenant_id`, `project_id` | UUIDs; tenant is the owning account                              |
| `event`                               | `LowCardinality(String)`                                         |
| `user_id`                             | `String`                                                         |
| `timestamp`, `received_at`            | `DateTime64(3, 'UTC')`; client time (or receive time) vs. server |
| `properties`                          | `JSON`                                                           |

- Engine `ReplacingMergeTree(received_at)`, `ORDER BY (project_id, event, timestamp, event_id)`. A redelivered event with the same `event_id` collapses during merges, but only **eventually**: use `FINAL` when an exact count matters.
- `PARTITION BY toYYYYMM(received_at)`, not `timestamp`: clients can send any timestamp, and partitioning on it would let them create a partition per month of arbitrary history.
- `properties` keeps value types, so numbers can be aggregated directly (`properties.amount::Float64`). `null` values are not stored: the key is simply absent.
- `DateTime64` is only guaranteed correct for 1900–2299. The API does not restrict timestamps to that range.

### Inserting events

`insertEvents(events: IngestedEvent[])` is a plain batch insert and rejects on failure. Call it with large batches (the worker sends up to 1000), not one row at a time, since every insert creates a part.

### Querying events

Every query is scoped by `tenant_id` and `project_id` and a `received_at` window, and takes its values as `query_params` (`{name:Type}` placeholders), never by string interpolation. Only fixed SQL fragments, such as the interval units in `dashboard.ts`, are joined into the text.

- **`listEvents`** pages with a keyset cursor on `(received_at, event_id)` (base64url JSON, opaque to clients) and fetches `limit + 1` rows to know whether another page exists. Offsets are avoided because they get slower with depth and shift as events arrive. Invalid cursors throw `InvalidCursorError`.
- **The dashboard helpers** return plain numbers (ClickHouse sends 64-bit counts as strings) and `getTimeseries` uses `WITH FILL` so empty buckets are zero. Its fill bounds must be `DateTime`, because `toStartOfInterval` returns `DateTime`, not `DateTime64`.
- Date columns are returned as ISO 8601 strings (`date_time_output_format: "iso"`), which match the shared schemas.
- The table is ordered by `(project_id, event, timestamp, event_id)`, so listing by `received_at` prunes by partition and project but sorts the matching rows. If that gets slow on a large project, add a projection ordered by `received_at`.
- Redelivered events can appear twice until ClickHouse merges them. `FINAL` is not used because it is slow.

---

## Kafka (`packages/kafka`)

Events flow `API → Kafka → worker → ClickHouse`. The API never writes to ClickHouse for ingestion.

### Rule

**All Kafka access happens inside this package** (KafkaJS is not imported anywhere else). Other packages use `publishEvents`, `runEventsConsumer`, `ensureTopics` and `closeKafka`.

### Layout

```
src/
  index.ts        public API
  client.ts       connectKafka(): builds a client from KAFKA_* env vars
  instance.ts     shared lazy client (cached on globalThis)
  topics.ts       Topics and TOPIC_DEFINITIONS (partitions, retention)
  admin.ts        ensureTopics(): creates missing topics
  topics-cli.ts   `pnpm kafka:topics`
  producer.ts     publishEvents(), sendToDeadLetter(), closeKafka()
  consumer.ts     runEventsConsumer()
```

### Local setup

```
docker compose up -d kafka kafka-ui   # broker on localhost:9092, UI on localhost:8088
pnpm kafka:topics                     # from the repo root; auto topic creation is off, run once
```

### Topics

- `ingestly.events`: 6 partitions, 7 day retention. Messages are `IngestedEvent` JSON keyed by `projectId:userId`, so one user's events stay ordered while a busy project still spreads over partitions.
- `ingestly.events.dlq`: 1 partition, 30 day retention. Messages the worker can never process (bad JSON, failed schema), with `x-error` and `x-source-*` headers.
- Partitions can only be increased later, and that remaps keys. `ensureTopics` never changes an existing topic.

### Producer

Idempotent, `acks=all`, one in-flight request. The client-level retry is short (about 1s total) so a broker outage turns into a fast 503, not a hung request.

### Consumer and worker

`apps/worker` runs `runEventsConsumer` (group `ingestly-clickhouse-writer`) with `insertEvents` as the handler.

- **At-least-once.** Offsets are committed per chunk only after the handler succeeds, so a crash can re-deliver events and ClickHouse may get duplicates.
- **Batching.** A fetch returns after 16 KB or 1s, and is handled in chunks of up to 1000 events.
- **Handler errors retry forever** with backoff (500ms up to 15s) while heartbeating, so an outage shows up as consumer lag instead of lost events. A row ClickHouse permanently rejects will block its partition.
- **Invalid messages go to the DLQ** and are skipped.
- **Shutdown** (`SIGINT`/`SIGTERM`): `stop()` waits for the batch in flight, then Kafka and ClickHouse are closed.
- The event schema is strict, so deploy the worker before an API that adds fields to `IngestedEvent`.

## Web App (`apps/web`)

### Directory structure

```
src/
  App.tsx               QueryClientProvider → AuthProvider → RouterProvider
  main.tsx              React root mount
  index.css             Tailwind v4 @theme tokens + base styles
  routes/
    index.tsx           createBrowserRouter — all top-level routes
  features/             one directory per product domain
    <feature>/
      components/       feature-local React components
      context/          React context + hook (e.g. AuthContext.tsx)
      hooks/            React Query hooks (e.g. useProjects, useProjectEvents)
      pages/            route-level page components
      routes/           route guards (PrivateRoute, PublicRoute)
  components/
    ui/                 shared, feature-agnostic UI primitives (Button, Input, …)
  lib/
    axios.ts            Axios instance + interceptors
    query.ts            QueryClient singleton
    api/
      index.ts          apiClient namespace export + re-exports from @ingestly/shared/schemas
      auth.ts           auth resource module
      accounts.ts       accounts resource module
      projects.ts       projects resource module
```

### Feature directory rules

- Each feature is self-contained: its components, context, pages, and routes all live under `features/<name>/`.
- Cross-feature imports are allowed only for things in `src/components/ui/` and `src/lib/`.
- Never import from one feature's internals into another feature.

### Calling the API

Always go through `apiClient` — never import the raw `api` Axios instance in a component or page.

```ts
import { apiClient } from "@/lib/api";

// In a React Query hook:
const { data } = useQuery({
  queryKey: ["account", id],
  queryFn: () => apiClient.accounts.me(id),
});

// Mutation:
const mutation = useMutation({ mutationFn: apiClient.auth.login });
```

The `apiClient` namespace mirrors the API's resource structure:

```
apiClient.auth.login(credentials)
apiClient.auth.register(credentials)
apiClient.accounts.me(id)
apiClient.accounts.update(id, body)
apiClient.accounts.remove(id)
apiClient.projects.list()
apiClient.projects.create(body)
apiClient.projects.update(id, body)
apiClient.projects.generateApiKey(id)
apiClient.projects.dashboard(id, { range })
apiClient.projects.listEvents(id, { range, event, userId, cursor, limit })
```

Add a new resource by creating `src/lib/api/<resource>.ts` and re-exporting it from `src/lib/api/index.ts`.

### Project pages

`/project/:projectId` is a layout (`ProjectPage`): it loads the projects, renders the header (project switcher and the Overview / Events tabs) and an `<Outlet>`. Nested pages get the project through `useOutletContext<ProjectOutletContext>()` and never refetch it.

| Route                 | Page                  | What it shows                                                                            |
| --------------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| `/project/:id`        | `ProjectOverviewPage` | Range picker, stat cards, events-over-time chart (Recharts), top events and users        |
| `/project/:id/events` | `EventsPage`          | Filterable, paginated table of raw events with a detail dialog and optional auto-refresh |

- **State lives in the URL.** `?range=` on both pages and `?event=` / `?user=` on the events page, so views can be shared and the dashboard's top-list rows can link to a pre-filtered events page. Defaults (`24h`, no filters) are left out of the URL.
- **Events filters apply on a button**, not as you type, so typing never fires requests. Pressing Apply with unchanged filters acts as a refresh. The dashboard's range picker applies immediately because it is a single control.
- **Pagination** uses `useInfiniteQuery` with the API's `nextCursor`. **Auto-refresh** is a switch that sets `refetchInterval` to 5s, which re-fetches every loaded page.
- **Charts** use Recharts with the brand colour from the theme; keep chart code inside the feature that owns it.

### React Query defaults

Configured in `src/lib/query.ts`:

```ts
{ staleTime: 60_000, retry: 1, refetchOnWindowFocus: false }
```

Do not override these per-query unless there is a specific reason.

### Auth

`AuthContext` (`features/auth/context/AuthContext.tsx`) manages the token in `localStorage`. Access it via `useAuth()`.

Route guards:

- `PrivateRoute` — redirects unauthenticated users to `/signin`.
- `PublicRoute` — redirects authenticated users away from auth pages to `/dashboard`.

### Path aliases

`@/` maps to `src/`. Always use `@/` for intra-app imports, never relative paths that traverse upward (`../../`).

### Styling

Tailwind CSS v4 via `@tailwindcss/vite`. Design tokens are defined in `src/index.css` under `@theme {}`. Do not use inline styles or non-token values.

---

## Commits

- **Small and focused** — one logical change per commit. Split by: deps first, then infrastructure, then feature code.
- **Conventional commits format**: `<type>(<scope>): <subject>`
  - Types: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `perf`, `ci`
  - Scope: the package or app name, e.g. `api`, `web`, `shared`, `db`
  - Example: `feat(api): add paginated response utility`
- **Subject**: one meaningful sentence, imperative mood, no period at the end.
- Never squash work into one giant commit — commit as you finish each logical unit.

---

## TypeScript

- `strict: true` everywhere.
- Prefer `import type` for type-only imports.
- No `any` — use `unknown` and narrow it.
- Zod schema names match their TypeScript type name (e.g. `AccountData` schema → `AccountData` type).

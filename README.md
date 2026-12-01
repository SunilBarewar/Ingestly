# Ingestly

Ingestly is a production-style event ingestion and analytics platform built with TypeScript, Fastify, Kafka, ClickHouse, PostgreSQL and React.

It demonstrates backend patterns that show up in real data infrastructure: API key authentication, asynchronous ingestion through Kafka, batched consumers, at-least-once delivery, retries with backoff, dead-letter handling, multi-tenant isolation, cursor-based pagination, analytical queries in ClickHouse, health checks, OpenAPI docs, load testing, and local infrastructure with Docker Compose.

## Flow

```mermaid
flowchart LR
    Client["Client apps"] -- "POST /v1/events<br/>x-api-key" --> API["Fastify API"]
    API -- "validate, then publish" --> Kafka[("Kafka<br/>ingestly.events")]
    Kafka --> Worker["Worker<br/>batch consumer"]
    Worker -- "batch insert" --> CH[("ClickHouse")]
    Worker -. "invalid messages" .-> DLQ[("Kafka<br/>dead-letter topic")]

    Web["React dashboard"] -- "JWT" --> API
    API -- "events and stats" --> CH
    API -- "accounts, projects, API keys" --> PG[("PostgreSQL")]
```

1. A client posts an event (or a batch of up to 100) with a project API key.
2. The API validates it, adds the server-side fields (event ID, account, project, receive time) and publishes it to Kafka. It answers `202 Accepted`, which means the event is queued, not yet stored.
3. The worker consumes events in batches and inserts them into ClickHouse. Messages that can never be processed go to a dead-letter topic.
4. The dashboard reads stats and events from the API, which queries ClickHouse. PostgreSQL holds accounts, projects and API keys.

## Features

- **Event ingestion API:** single and batch endpoints (up to 100 events per request), authenticated with a per-project API key.
- **Reliable queueing:** Kafka with `acks=all` and an idempotent producer, so an accepted event is durable. If Kafka is down the API returns `503` instead of accepting events it cannot keep.
- **Batched, fault-tolerant worker:** at-least-once delivery, batched ClickHouse inserts, automatic retry with backoff, and a dead-letter topic for invalid messages.
- **Multi-tenant:** every query is scoped to the account and project, and ownership is checked before any read.
- **Dashboard:** total events, unique users, events per minute, an events-over-time chart, and top events and users, for 1 hour to 30 days.
- **Events explorer:** a filterable, paginated table of raw events with a detail view and optional auto-refresh.
- **Accounts and projects:** sign up, log in, manage projects, and generate or rotate API keys.
- **API docs and health checks:** interactive OpenAPI docs at `/docs`, plus `/health` and `/health/ready` (checks Postgres, ClickHouse and Kafka).
- **Load testing:** an autocannon script to measure ingestion throughput and latency.

## Tech stack

| Area      | Technology                                                        |
| --------- | ----------------------------------------------------------------- |
| Language  | TypeScript (Node.js), pnpm workspaces, Turborepo                  |
| API       | Fastify, Zod (validation and OpenAPI), JWT auth                   |
| Streaming | Apache Kafka (KRaft), KafkaJS, Kafka UI                           |
| Storage   | ClickHouse (events), PostgreSQL with Drizzle ORM (metadata)       |
| Web       | React, Vite, Tailwind CSS, TanStack Query, React Router, Recharts |
| Tooling   | Docker Compose, oxlint, oxfmt, autocannon                         |

## Run it locally

**Requirements:** Node.js 20+, pnpm 10+ and Docker.

**1. Install dependencies**

```bash
pnpm install
```

**2. Start the infrastructure** (Postgres, ClickHouse, Kafka, Kafka UI and Redis)

```bash
docker compose up -d
```

| Service    | Address               |
| ---------- | --------------------- |
| PostgreSQL | `localhost:5433`      |
| ClickHouse | `localhost:8123`      |
| Kafka      | `localhost:9092`      |
| Kafka UI   | http://localhost:8088 |
| Redis      | `localhost:6380`      |

**3. Create the env files.** Each app and package has an `.env.example` with working local defaults:

```bash
for dir in apps/api apps/worker apps/web packages/db packages/clickhouse packages/kafka; do
  cp -n "$dir/.env.example" "$dir/.env"
done
```

In `apps/api/.env`, replace `JWT_SECRET` and `API_KEY_PEPPER` with your own random strings of at least 32 characters.

**4. Prepare the databases and topics** (once)

```bash
pnpm db:migrate           # Postgres tables
pnpm clickhouse:migrate   # ClickHouse events table
pnpm kafka:topics         # Kafka topics (auto-creation is off)
```

**5. Start the apps.** Either everything at once, or in separate terminals:

```bash
pnpm dev                  # API, worker and web together

pnpm dev:api              # http://localhost:8000
pnpm dev:worker           # consumes Kafka, writes ClickHouse
pnpm dev:web              # http://localhost:5173
```

The worker must be running, or events only pile up in Kafka.

## Using it

**1. Sign up and open a project.** Go to http://localhost:5173, create an account and log in. A default project is created for you.

**2. Generate an API key.** Click **API key** in the header and generate one. It is shown only once, so copy it. Rotating a key stops the old one working immediately.

**3. Send events.** Use the key in the `x-api-key` header:

```bash
# one event
curl -X POST http://localhost:8000/v1/events \
  -H "x-api-key: YOUR_API_KEY" \
  -H "content-type: application/json" \
  -d '{"event": "signup", "userId": "user_42", "properties": {"plan": "pro"}}'

# a batch (1 to 100 events)
curl -X POST http://localhost:8000/v1/events/batch \
  -H "x-api-key: YOUR_API_KEY" \
  -H "content-type: application/json" \
  -d '{"events": [
        {"event": "page_view", "userId": "user_42"},
        {"event": "purchase", "userId": "user_43", "properties": {"amount": 49.9}}
      ]}'
```

An event has a required `event` name and `userId`, and optional `timestamp` (ISO 8601, defaults to receive time) and `properties` (flat key/value pairs, up to 50). A successful call returns `202`.

**4. See the results.** A second or two later, events appear in the project:

- **Overview:** stat cards, the events-over-time chart, and top events and users. Pick a time range at the top, and click a top-list row to jump to the matching events.
- **Events:** the raw events. Filter by time range, event name or user ID and press **Apply**, click a row for the full JSON, and turn on **Auto-refresh** to watch new events arrive.

**5. Explore the API.** Interactive docs are at http://localhost:8000/docs, and readiness at http://localhost:8000/health/ready.

**Watch the pipeline.** Open Kafka UI at http://localhost:8088 to see the `ingestly.events` topic, its messages, and the consumer lag of the `ingestly-clickhouse-writer` group.

## Load testing

```bash
cp apps/load-test/.env.example apps/load-test/.env   # then set LOAD_API_KEY
pnpm load-test -c 50 -d 30 -b 100                     # 50 connections, 30s, batches of 100
```

See [apps/load-test](apps/load-test/README.md) for all options and how to read the results.

## Project structure

```
apps/
  api/          Fastify REST API (auth, projects, ingestion, events and dashboard queries)
  worker/       Kafka consumer that writes events to ClickHouse
  web/          React dashboard
  load-test/    autocannon load-testing script
packages/
  shared/       Zod schemas, types and error classes shared by every app
  db/           PostgreSQL client, migrations and queries (Drizzle)
  clickhouse/   ClickHouse client, migrations, insert and query helpers
  kafka/        Kafka client, topics, event producer and consumer
```

Each datastore is only accessed inside its own package. Code style, patterns and design decisions are documented in [CONVENTIONS.md](CONVENTIONS.md).

## Useful commands

```bash
pnpm typecheck    # type-check every workspace
pnpm lint         # oxlint
pnpm fmt          # format with oxfmt
```

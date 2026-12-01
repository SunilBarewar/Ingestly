import autocannon from "autocannon";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    connections: { type: "string", short: "c", default: "50" },
    duration: { type: "string", short: "d", default: "30" },
    batch: { type: "string", short: "b", default: "0" },
    rate: { type: "string", short: "r" },
    users: { type: "string", default: "1000" },
    "allow-remote": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (values.help) {
  console.log(`Usage: pnpm load-test [options]

  -c, --connections <n>  concurrent connections            (default 50)
  -d, --duration <s>     test length in seconds            (default 30)
  -b, --batch <n>        events per request, 1-100; 0 sends single events to /v1/events,
                         anything else sends batches to /v1/events/batch (default 0)
  -r, --rate <n>         cap on requests per second, across all connections (default: no cap)
      --users <n>        distinct user ids to spread events over (default 1000)
      --allow-remote     allow a target that is not localhost

Target and key come from LOAD_API_URL and LOAD_API_KEY (see .env.example).`);
  process.exit(0);
}

function intOption(name: string, raw: string | undefined, min: number, max: number): number {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    console.error(`--${name} must be an integer between ${min} and ${max}`);
    process.exit(1);
  }
  return value;
}

const connections = intOption("connections", values.connections, 1, 10_000);
const duration = intOption("duration", values.duration, 1, 3600);
const batch = intOption("batch", values.batch, 0, 100);
const users = intOption("users", values.users, 1, 1_000_000);
const rate = values.rate === undefined ? undefined : intOption("rate", values.rate, 1, 1_000_000);

const baseUrl = process.env.LOAD_API_URL ?? "http://localhost:8000";
const apiKey = process.env.LOAD_API_KEY;

if (!apiKey) {
  console.error("LOAD_API_KEY is not set. Copy .env.example to .env and add a project API key.");
  process.exit(1);
}

// A load test writes real events, so refuse anything but a local target unless told otherwise.
const hostname = new URL(baseUrl).hostname;
const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname);
if (!isLocal && !values["allow-remote"]) {
  console.error(`${baseUrl} is not local. Pass --allow-remote if you really mean to load it.`);
  process.exit(1);
}

const EVENT_NAMES = [
  "page_view",
  "product_viewed",
  "add_to_cart",
  "click",
  "subscription_cancelled",
  "signup",
  "purchase",
  "user_registered",
];
const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)]!;

// Each name gets a 1-5 suffix (page_view_3, click_1, ...), so the top lists show variety.
const VARIANTS = 5;
const randomEventName = () => `${pick(EVENT_NAMES)}_${1 + Math.floor(Math.random() * VARIANTS)}`;

function makeEvent() {
  return {
    event: randomEventName(),
    userId: `load_user_${Math.floor(Math.random() * users)}`,
    properties: { source: "load-test", value: Math.floor(Math.random() * 1000), ok: true },
  };
}

const eventsPerRequest = batch === 0 ? 1 : batch;
const path = batch === 0 ? "/v1/events" : "/v1/events/batch";

console.log(
  `Target ${baseUrl}${path}: ${connections} connections for ${duration}s, ` +
    `${eventsPerRequest} event(s) per request${rate ? `, capped at ${rate} req/s` : ""}`,
);

const options: autocannon.Options = {
  url: baseUrl,
  connections,
  duration,
  overallRate: rate,
  requests: [
    {
      method: "POST",
      path,
      headers: { "content-type": "application/json", "x-api-key": apiKey },
      // Runs before every request, so each one carries fresh events.
      setupRequest: (request) => {
        request.body = JSON.stringify(
          batch === 0 ? makeEvent() : { events: Array.from({ length: batch }, makeEvent) },
        );
        return request;
      },
    },
  ],
};

const result = await new Promise<autocannon.Result>((resolve, reject) => {
  const instance = autocannon(options, (error, finished) =>
    error ? reject(error) : resolve(finished),
  );
  autocannon.track(instance, { renderProgressBar: true, renderLatencyTable: false });
});

const statusCodes = result.statusCodeStats ?? {};

const accepted = statusCodes["202"]?.count ?? 0;
const failed = result.requests.total - accepted;
const seconds = result.duration || duration;

console.log(`
Requests      ${result.requests.total.toLocaleString()} total, ${result.requests.average.toFixed(0)}/s average (${result.requests.min}-${result.requests.max}/s)
Events        ${(accepted * eventsPerRequest).toLocaleString()} accepted, about ${((accepted * eventsPerRequest) / seconds).toFixed(0)}/s
Latency (ms)  p50 ${result.latency.p50}  p90 ${result.latency.p90}  p99 ${result.latency.p99}  max ${result.latency.max}
Throughput    ${(result.throughput.average / 1024).toFixed(0)} KB/s
Status        ${Object.entries(statusCodes)
  .map(([code, stats]) => `${code}: ${stats.count}`)
  .join("  ")}
Failures      ${failed} not accepted, ${result.errors} errors, ${result.timeouts} timeouts

Counts are responses received before the timer ended; the last few in-flight requests are still
accepted, so ClickHouse can end up with slightly more. Events are now in Kafka: check the worker's
lag in Kafka UI (localhost:8088) and the project's dashboard to see when they have all landed.`);

if (failed > 0 || result.errors > 0) process.exitCode = 1;

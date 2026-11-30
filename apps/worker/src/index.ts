import { closeClickHouse, insertEvents } from "@ingestly/clickhouse";
import { closeKafka, runEventsConsumer } from "@ingestly/kafka";

import "./env.ts";

const consumer = await runEventsConsumer({ handler: insertEvents });
console.info("worker started, consuming events");

let shuttingDown = false;

async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received, shutting down`);
  await consumer.stop();
  await closeKafka();
  await closeClickHouse();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

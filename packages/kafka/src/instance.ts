import { connectKafka, type Kafka } from "./client.ts";

// Cached on globalThis so dev-server hot reloads reuse one handle
// instead of creating a new one on every reload.
const globalForKafka = globalThis as typeof globalThis & {
  __ingestlyKafka?: Kafka;
};

/**
 * Shared Kafka handle, created lazily from the KAFKA_* env vars on first use,
 * so importing this module never throws or opens a connection by itself.
 */
export function getKafka(): Kafka {
  return (globalForKafka.__ingestlyKafka ??= connectKafka());
}

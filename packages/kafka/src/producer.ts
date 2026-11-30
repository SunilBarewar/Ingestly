import type { IngestedEvent } from "@ingestly/shared/schemas";
import { Partitioners, type Producer } from "kafkajs";

import { getKafka } from "./instance.ts";
import { Topics } from "./topics.ts";

// Cached on globalThis (like the other shared clients) so hot reloads reuse one connection.
// The promise is cached, not the producer, so concurrent first calls share a single connect().
const globalForProducer = globalThis as typeof globalThis & {
  __ingestlyKafkaProducer?: Promise<Producer>;
};

function getProducer(): Promise<Producer> {
  globalForProducer.__ingestlyKafkaProducer ??= (async () => {
    const producer = getKafka().producer({
      // Retried sends can't create duplicates, and every send waits for all in-sync replicas.
      idempotent: true,
      // The v2 default (murmur2, same as the Java client); naming it also silences a startup warning.
      createPartitioner: Partitioners.DefaultPartitioner,
      maxInFlightRequests: 1,
      // Fail fast: the API turns a failure into a 503 and the client retries.
      retry: { retries: 3, initialRetryTime: 100, maxRetryTime: 2000 },
    });
    await producer.connect();
    return producer;
  })().catch((error: unknown) => {
    // Don't cache a failed connect, so the next call tries again.
    globalForProducer.__ingestlyKafkaProducer = undefined;
    throw error;
  });
  return globalForProducer.__ingestlyKafkaProducer;
}

/**
 * Publishes events to the events topic in a single request and resolves once the broker has
 * acknowledged all of them. Events with the same project and user share a key, so they land on
 * the same partition and keep their order, while one busy project still spreads across partitions.
 * Throws if the broker can't be reached or doesn't acknowledge in time.
 */
export async function publishEvents(events: IngestedEvent[]): Promise<void> {
  if (events.length === 0) return;

  const producer = await getProducer();
  await producer.send({
    topic: Topics.EVENTS,
    acks: -1,
    messages: events.map((event) => ({
      key: `${event.projectId}:${event.userId}`,
      value: JSON.stringify(event),
    })),
  });
}

export type DeadLetter = {
  key: Buffer | null;
  /** The original message value, untouched, so it can be inspected or replayed. */
  value: Buffer | null;
  reason: string;
  source: { topic: string; partition: number; offset: string };
};

/** Parks messages that can never be processed on the dead-letter topic, with why and where from. */
export async function sendToDeadLetter(letters: DeadLetter[]): Promise<void> {
  if (letters.length === 0) return;

  const producer = await getProducer();
  await producer.send({
    topic: Topics.EVENTS_DLQ,
    acks: -1,
    messages: letters.map(({ key, value, reason, source }) => ({
      key,
      value,
      headers: {
        "x-error": reason,
        "x-source-topic": source.topic,
        "x-source-partition": String(source.partition),
        "x-source-offset": source.offset,
      },
    })),
  });
}

/** Disconnect the shared producer (graceful shutdown, tests). */
export async function closeKafka(): Promise<void> {
  const pending = globalForProducer.__ingestlyKafkaProducer;
  if (!pending) return;
  globalForProducer.__ingestlyKafkaProducer = undefined;
  const producer = await pending.catch(() => undefined);
  await producer?.disconnect();
}

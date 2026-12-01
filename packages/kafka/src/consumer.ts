import { IngestedEvent } from "@ingestly/shared/schemas";
import type { EachBatchPayload, KafkaMessage } from "kafkajs";

import { getKafka } from "./instance.ts";
import { sendToDeadLetter, type DeadLetter } from "./producer.ts";
import { Topics } from "./topics.ts";

export type ConsumerLogger = Pick<Console, "info" | "warn" | "error">;

export type EventsConsumerOptions = {
  /** Offsets are committed only after this resolves; if it throws, the batch is retried. */
  handler: (events: IngestedEvent[]) => Promise<void>;
  groupId?: string;
  maxBatchSize?: number;
  maxWaitMs?: number;
  minBytes?: number;
  /** Partitions processed in parallel by this worker. */
  concurrency?: number;
  logger?: ConsumerLogger;
};

const DEFAULT_GROUP_ID = "ingestly-clickhouse-writer";
const RETRY_START_MS = 500;
const RETRY_MAX_MS = 15_000;

type Parsed = { event: IngestedEvent } | { error: string };

function parseMessage(message: KafkaMessage): Parsed {
  if (!message.value) return { error: "empty message" };

  let json: unknown;
  try {
    json = JSON.parse(message.value.toString("utf8"));
  } catch {
    return { error: "invalid JSON" };
  }

  const result = IngestedEvent.safeParse(json);
  if (result.success) return { event: result.data };

  const issues = result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
  return { error: `schema: ${issues.join("; ")}`.slice(0, 500) };
}

// Heartbeats while waiting so the group doesn't think this consumer died.
async function waitWithHeartbeat(
  ms: number,
  heartbeat: () => Promise<void>,
  isRunning: () => boolean,
) {
  const end = Date.now() + ms;
  while (isRunning() && Date.now() < end) {
    await new Promise((resolve) => setTimeout(resolve, Math.min(1000, end - Date.now())));
    await heartbeat();
  }
}

/**
 * Consumes the events topic in batches, at-least-once. Invalid messages go to the dead-letter
 * topic instead of blocking the partition.
 */
export async function runEventsConsumer(
  options: EventsConsumerOptions,
): Promise<{ stop: () => Promise<void> }> {
  const {
    handler,
    groupId = DEFAULT_GROUP_ID,
    maxBatchSize = 1000,
    maxWaitMs = 1000,
    minBytes = 16 * 1024,
    concurrency = 1,
    logger = console,
  } = options;

  const consumer = getKafka().consumer({
    groupId,
    minBytes,
    maxWaitTimeInMs: maxWaitMs,
  });

  // Retries until it succeeds, so an outage pauses consumption (visible as lag) instead of dropping events.
  async function retrying<T>(
    what: string,
    work: () => Promise<T>,
    { heartbeat, isRunning }: Pick<EachBatchPayload, "heartbeat" | "isRunning">,
  ): Promise<T> {
    let delay = RETRY_START_MS;
    for (;;) {
      try {
        return await work();
      } catch (error) {
        if (!isRunning()) throw error;
        logger.warn(`${what} failed, retrying in ${delay}ms:`, error);
        await waitWithHeartbeat(delay, heartbeat, isRunning);
        delay = Math.min(delay * 2, RETRY_MAX_MS);
      }
    }
  }

  async function eachBatch({
    batch,
    resolveOffset,
    heartbeat,
    isRunning,
    isStale,
  }: EachBatchPayload) {
    const control = { heartbeat, isRunning };

    for (let start = 0; start < batch.messages.length; start += maxBatchSize) {
      if (!isRunning() || isStale()) return;

      const chunk = batch.messages.slice(start, start + maxBatchSize);
      const events: IngestedEvent[] = [];
      const deadLetters: DeadLetter[] = [];

      for (const message of chunk) {
        const parsed = parseMessage(message);
        if ("event" in parsed) {
          events.push(parsed.event);
        } else {
          deadLetters.push({
            key: message.key,
            value: message.value,
            reason: parsed.error,
            source: { topic: batch.topic, partition: batch.partition, offset: message.offset },
          });
        }
      }

      if (deadLetters.length > 0) {
        logger.warn(`${deadLetters.length} unprocessable message(s) sent to the dead-letter topic`);
        await retrying("dead-letter publish", () => sendToDeadLetter(deadLetters), control);
      }
      if (events.length > 0) {
        await retrying("handler", () => handler(events), control);
      }

      resolveOffset(chunk[chunk.length - 1]!.offset);
      await heartbeat();
      console.log("Processed batch", events.length);
    }
  }

  await consumer.connect();
  // A new group reads from the start, so events published before the worker first ran aren't skipped.
  await consumer.subscribe({ topic: Topics.EVENTS, fromBeginning: true });
  await consumer.run({
    eachBatchAutoResolve: false,
    partitionsConsumedConcurrently: concurrency,
    eachBatch,
  });

  return { stop: () => consumer.disconnect() };
}

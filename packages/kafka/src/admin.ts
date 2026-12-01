import { getKafka } from "./instance.ts";
import { TOPIC_DEFINITIONS } from "./topics.ts";

/**
 * Creates any topic from `TOPIC_DEFINITIONS` that doesn't exist yet (auto-creation is off on the
 * broker). Safe to run repeatedly. Existing topics are left as they are, so changing a definition
 * later does not alter a topic that already exists.
 */
export async function ensureTopics(): Promise<{ created: string[]; existing: string[] }> {
  const admin = getKafka().admin();
  await admin.connect();
  try {
    const present = new Set(await admin.listTopics());
    const missing = TOPIC_DEFINITIONS.filter(({ topic }) => !present.has(topic));

    if (missing.length > 0) {
      await admin.createTopics({ waitForLeaders: true, topics: missing });
    }

    return {
      created: missing.map(({ topic }) => topic),
      existing: TOPIC_DEFINITIONS.filter(({ topic }) => present.has(topic)).map(
        ({ topic }) => topic,
      ),
    };
  } finally {
    await admin.disconnect();
  }
}

/** Resolves if the broker answers a metadata request, rejects otherwise. */
export async function pingKafka(): Promise<void> {
  const admin = getKafka().admin();
  await admin.connect();
  try {
    await admin.describeCluster();
  } finally {
    await admin.disconnect();
  }
}

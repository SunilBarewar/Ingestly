const DAY_MS = 24 * 60 * 60 * 1000;

export const Topics = {
  EVENTS: "ingestly.events",
  EVENTS_DLQ: "ingestly.events.dlq",
} as const;

export type TopicName = (typeof Topics)[keyof typeof Topics];

export type TopicDefinition = {
  topic: TopicName;
  numPartitions: number;
  replicationFactor: number;
  configEntries: { name: string; value: string }[];
};

// Partitions cap consumer parallelism (one consumer per partition within a group) and can
// only be increased later, which remaps keys to partitions, so leave headroom.
export const TOPIC_DEFINITIONS: TopicDefinition[] = [
  {
    topic: Topics.EVENTS,
    numPartitions: 6,
    replicationFactor: 1,
    configEntries: [{ name: "retention.ms", value: String(7 * DAY_MS) }],
  },
  {
    topic: Topics.EVENTS_DLQ,
    numPartitions: 1,
    replicationFactor: 1,
    configEntries: [{ name: "retention.ms", value: String(30 * DAY_MS) }],
  },
];

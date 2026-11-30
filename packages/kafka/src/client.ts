import { Kafka, logLevel } from "kafkajs";

export type ConnectKafkaOptions = {
  brokers?: string[];
  clientId?: string;
};

function parseBrokers(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((broker) => broker.trim())
    .filter(Boolean);
}

/** Creates a Kafka handle. No connection is opened until a producer, consumer or admin connects. */
export function connectKafka(options: ConnectKafkaOptions = {}): Kafka {
  const brokers = options.brokers ?? parseBrokers(process.env.KAFKA_BROKERS);
  if (brokers.length === 0) {
    throw new Error("KAFKA_BROKERS is not set");
  }

  return new Kafka({
    clientId: options.clientId ?? process.env.KAFKA_CLIENT_ID ?? "ingestly",
    brokers,
    logLevel: logLevel.WARN,
  });
}

export type { Kafka };

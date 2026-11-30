-- One row per ingested event. Mirrors `IngestedEvent` in @ingestly/shared.
--
-- ORDER BY: queries are "for this project, this event, over time", and leading with
--   project_id keeps a tenant's data together.
-- PARTITION BY received_at (not timestamp): clients may send any timestamp, so partitioning
--   on it would let them create a partition per month of arbitrary history.
-- ReplacingMergeTree(received_at): a redelivered event with the same event_id collapses
--   during merges (eventually; use FINAL for exact counts).
CREATE TABLE IF NOT EXISTS events
(
    event_id    UUID,
    tenant_id   UUID,
    project_id  UUID,
    event       LowCardinality(String),
    user_id     String,
    timestamp   DateTime64(3, 'UTC'),
    received_at DateTime64(3, 'UTC'),
    properties  JSON
)
ENGINE = ReplacingMergeTree(received_at)
PARTITION BY toYYYYMM(received_at)
ORDER BY (project_id, event, timestamp, event_id)

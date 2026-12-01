# Load test

Sends a stream of events to the Ingestly API with [autocannon](https://github.com/mcollina/autocannon) and reports how the ingestion endpoints hold up.

It exercises `POST /v1/events` (single events) and `POST /v1/events/batch` (up to 100 events per request). Each request carries fresh random events: event names such as `page_view`, `add_to_cart` or `user_registered` with a 1-5 suffix (`page_view_3`, `click_1`, and so on, 40 distinct names), random user ids and a few properties.

## Setup

```bash
cp apps/load-test/.env.example apps/load-test/.env
```

Then edit `.env`:

| Variable       | Default                 | Description                                                                       |
| -------------- | ----------------------- | --------------------------------------------------------------------------------- |
| `LOAD_API_URL` | `http://localhost:8000` | The API to load                                                                   |
| `LOAD_API_KEY` | none (required)         | A project API key (dashboard header, then **API key**). Events go to that project |

The stack must be running, including the worker, or events only pile up in Kafka:

```bash
docker compose up -d
pnpm dev:api
pnpm dev:worker
```

## Usage

Run from the repo root:

```bash
pnpm load-test [options]
```

| Option                  | Default | Description                                                                                                           |
| ----------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| `-c, --connections <n>` | 50      | Concurrent connections                                                                                                |
| `-d, --duration <s>`    | 30      | Test length in seconds                                                                                                |
| `-b, --batch <n>`       | 0       | Events per request, 1-100. `0` sends single events to `/v1/events`; anything else sends batches to `/v1/events/batch` |
| `-r, --rate <n>`        | no cap  | Cap on requests per second across all connections                                                                     |
| `--users <n>`           | 1000    | Distinct user ids to spread events over                                                                               |
| `--allow-remote`        | off     | Allow a target that is not localhost                                                                                  |
| `-h, --help`            |         | Show the options                                                                                                      |

### Examples

```bash
pnpm load-test -c 20 -d 10             # gentle first run
pnpm load-test                         # defaults: 50 connections, 30s, single events
pnpm load-test -c 50 -d 30 -b 100      # batches of 100 events
pnpm load-test -c 100 -d 60 -r 500     # steady 500 requests/s for a minute
pnpm load-test -c 200 -d 60 -b 50      # stress: as fast as possible
```

## Reading the results

```
Requests      1,800 total, 60/s average (58-61/s)
Events        1,800 accepted, about 60/s
Latency (ms)  p50 5  p90 23  p99 33  max 35
Throughput    24 KB/s
Status        202: 1800
Failures      0 not accepted, 0 errors, 0 timeouts
```

- **Events** counts requests answered with `202`, times the batch size. A `202` means the event is queued in Kafka, not yet stored.
- **Counts are responses received before the timer ended.** The last few in-flight requests are still accepted by the server, so ClickHouse can end up with slightly more.
- **The exit code is 1** if any request was not accepted or errored.

## What the report does not tell you

The test measures the API side only: how fast it validates events and publishes them to Kafka. Whether the events then reach ClickHouse depends on the worker. To see that:

- Open Kafka UI at `localhost:8088` and watch the lag of the `ingestly-clickhouse-writer` group. It grows while the test runs and should drain back to 0 afterwards.
- Compare the project's dashboard total with the number of events accepted.

The worker is the likely bottleneck. Raise `-r` in steps: the highest rate at which the lag still drains back to 0 is the sustainable throughput.

## Safety

A load test writes real events to the project whose key you use, so use a throwaway project. The script refuses any target that is not `localhost`, `127.0.0.1` or `::1` unless you pass `--allow-remote`.

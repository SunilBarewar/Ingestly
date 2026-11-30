# Ingestly — High-Throughput Event Ingestion Platform

## What is Ingestly?

Ingestly is a distributed, high-throughput event ingestion platform designed to collect, process, store, and query large volumes of application events in a reliable and scalable manner.

The platform allows applications and services to send events such as user signups, product views, purchases, payments, clicks, and other business activities through a simple HTTP API.

Instead of processing and storing every event synchronously, Ingestly uses an asynchronous, event-driven architecture to handle incoming traffic efficiently.

The goal is to build a simplified version of the ingestion infrastructure behind platforms like Mixpanel, Segment, and Amplitude, focusing primarily on backend engineering, distributed systems, and data processing rather than building a full-fledged analytics product.

## What are we building?

We are building an end-to-end event ingestion pipeline with four major responsibilities:

1. **Event Ingestion:** Provide HTTP APIs that allow applications to submit individual events or batches of events. Handle authentication, multi-tenancy, validation, payload limits, and rate limiting.

2. **Event Streaming and Processing:** Use Apache Kafka as the distributed messaging layer to buffer incoming events and decouple ingestion from downstream processing. Build independent consumers that process events asynchronously, handle failures, retry transient errors, and manage duplicate deliveries.

3. **Event Storage:** Use ClickHouse as the analytical storage engine to efficiently store and query large volumes of event data. PostgreSQL will store platform metadata such as tenants, projects, API keys, and event schemas.

4. **Event Querying and Analytics:** Expose APIs that allow tenants to query their ingested events, retrieve event counts, analyze trends over time, and break down events by their properties.

## High-Level Architecture

The expected data flow looks like this:

Client Applications → Ingestion API → Validation → Kafka → Consumer Workers → ClickHouse → Query APIs

PostgreSQL manages tenant information, project configurations, API keys, and other metadata.

## Core Engineering Challenges

The primary objective is to explore and solve real-world backend engineering problems, including:

- High-throughput HTTP ingestion and efficient batch processing.
- Kafka partitioning, consumer groups, and horizontal scalability.
- Backpressure and consumer lag management.
- Reliable event processing and at-least-once delivery.
- Idempotency and duplicate event handling.
- Efficient batch inserts and analytical queries in ClickHouse.
- Multi-tenant isolation, rate limiting, and resource management.
- Fault tolerance, retries, and dead-letter queues.
- Performance benchmarking and infrastructure observability.

## Technology Stack

- **Runtime:** Node.js, TypeScript
- **Framework:** Fastify
- **Messaging:** Apache Kafka, KafkaJS
- **Metadata Database:** PostgreSQL
- **Analytical Database:** ClickHouse
- **Infrastructure:** Docker, AWS EC2
- **Load Testing:** k6
- **Monitoring:** Prometheus

## Project Goals

Ingestly is primarily a backend engineering and learning project. It is not intended to be a complete commercial analytics SaaS.

The goal is to progressively build and benchmark a distributed ingestion system, understand its bottlenecks, experiment with scaling strategies, and document the engineering decisions behind it.

We will start with a working ingestion pipeline and gradually optimize it to handle thousands of events per second, measuring throughput, latency, consumer lag, storage performance, and system resource utilization.

**The ultimate objective is to understand how production-grade event ingestion infrastructure works and gain practical experience designing, building, scaling, and operating high-throughput distributed backend systems.**

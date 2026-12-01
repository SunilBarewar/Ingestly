import { pingClickHouse } from "@ingestly/clickhouse";
import { pingDatabase } from "@ingestly/db";
import { pingKafka } from "@ingestly/kafka";
import { HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";

const statusResponse = <S extends string>(status: S) => z.object({ status: z.literal(status) });

const serviceState = z.enum(["ok", "unavailable"]);

const readyResponse = z.object({
  status: serviceState,
  services: z.record(z.string(), serviceState),
});

const checks: Record<string, () => Promise<void>> = {
  postgres: pingDatabase,
  clickhouse: pingClickHouse,
  kafka: pingKafka,
};

export const healthRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/health",
    {
      schema: {
        tags: ["health"],
        summary: "Liveness check",
        response: { [HttpStatus.OK]: statusResponse("ok") },
      },
    },
    async () => ({ status: "ok" as const }),
  );

  app.get(
    "/health/ready",
    {
      schema: {
        tags: ["health"],
        summary: "Readiness check of all backing services",
        response: {
          [HttpStatus.OK]: readyResponse,
          [HttpStatus.SERVICE_UNAVAILABLE]: readyResponse,
        },
      },
    },
    async (_request, reply) => {
      const entries = await Promise.all(
        Object.entries(checks).map(async ([name, ping]) => {
          try {
            await ping();
            return [name, "ok"] as const;
          } catch (error) {
            app.log.error(error, `${name} health check failed`);
            return [name, "unavailable"] as const;
          }
        }),
      );
      const services = Object.fromEntries(entries);
      const healthy = entries.every(([, state]) => state === "ok");

      return reply
        .code(healthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE)
        .send({ status: healthy ? "ok" : "unavailable", services });
    },
  );
};

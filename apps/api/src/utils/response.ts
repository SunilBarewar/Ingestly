import type { PaginationMeta } from "@ingestly/shared/schemas";
import type { FastifyReply } from "fastify";

export function successResponse<T>(
  reply: FastifyReply,
  statusCode: number,
  { message, data }: { message: string; data: T },
) {
  return reply.code(statusCode).send({ message, data });
}

export function paginatedResponse<T>(
  reply: FastifyReply,
  statusCode: number,
  {
    message,
    data,
    total,
    page,
    limit,
  }: { message: string; data: T[]; total: number; page: number; limit: number },
) {
  const meta: PaginationMeta = { total, page, limit, totalPages: Math.ceil(total / limit) };
  return reply.code(statusCode).send({ message, data, meta });
}

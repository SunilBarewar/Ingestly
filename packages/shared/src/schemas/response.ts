import { z } from "zod";

// --- Success ---

export const apiResponse = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    message: z.string(),
    data: dataSchema,
  });

export type ApiResponse<T> = { message: string; data: T };

// For routes that return no meaningful data (e.g. delete)
export const AckResponse = apiResponse(z.null());
export type AckResponse = z.infer<typeof AckResponse>;

// --- Pagination ---

export const PaginationMeta = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});

export const paginatedResponse = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    message: z.string(),
    data: z.array(itemSchema),
    meta: PaginationMeta,
  });

export type PaginationMeta = z.infer<typeof PaginationMeta>;
export type PaginatedResponse<T> = { message: string; data: T[]; meta: PaginationMeta };

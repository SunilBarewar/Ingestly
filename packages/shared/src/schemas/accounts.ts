import { z } from "zod";

import { apiResponse } from "./response.ts";

export const AccountData = z.object({
  id: z.uuid(),
  email: z.email(),
  hasApiKey: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const AccountResponse = apiResponse(AccountData);

export const UpdateAccountBody = z
  .object({
    email: z.email().optional(),
    password: z.string().min(8).optional(),
  })
  .refine((body) => body.email !== undefined || body.password !== undefined, {
    message: "Provide at least one of: email, password",
  });

export const ApiKeyData = z.object({ apiKey: z.string() });
export const ApiKeyResponse = apiResponse(ApiKeyData);

export type AccountData = z.infer<typeof AccountData>;
export type AccountResponse = z.infer<typeof AccountResponse>;
export type UpdateAccountBody = z.infer<typeof UpdateAccountBody>;
export type ApiKeyData = z.infer<typeof ApiKeyData>;
export type ApiKeyResponse = z.infer<typeof ApiKeyResponse>;

import type { Account } from "@ingestly/db";
import { HttpStatus } from "@ingestly/shared";
import {
  AckResponse,
  AccountData,
  AccountResponse,
  ApiKeyResponse,
  AuthResponse,
  CredentialsBody,
  UpdateAccountBody,
} from "@ingestly/shared/schemas";
import { z } from "zod";

import { ErrorResponse } from "@/schemas/error.ts";

export {
  AckResponse,
  AccountData,
  AccountResponse,
  ApiKeyResponse,
  AuthResponse,
  CredentialsBody,
  UpdateAccountBody,
};

export const IdParams = z.object({ id: z.uuid() });

export function toAccountData(account: Account): AccountData {
  return {
    id: account.id,
    email: account.email,
    hasApiKey: account.apiKeyHash !== null,
    createdAt: account.createdAt.toISOString(),
    updatedAt: account.updatedAt.toISOString(),
  };
}

/** Shown as a lock icon / "Authorize" box in the OpenAPI docs. */
export const security = [{ bearerAuth: [] }];

/** Responses every protected route can return. */
export const protectedErrorResponses = {
  [HttpStatus.UNAUTHORIZED]: ErrorResponse,
  [HttpStatus.FORBIDDEN]: ErrorResponse,
  [HttpStatus.NOT_FOUND]: ErrorResponse,
};

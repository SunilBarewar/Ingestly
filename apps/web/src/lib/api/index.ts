import { accounts } from "./accounts";
import { auth } from "./auth";

export const apiClient = {
  auth,
  accounts,
};

export type {
  AckResponse,
  AccountData,
  AccountResponse,
  ApiKeyData,
  ApiKeyResponse,
  ApiResponse,
  AuthData,
  AuthResponse,
  CredentialsBody,
  ErrorResponse,
  PaginatedResponse,
  PaginationMeta,
  UpdateAccountBody,
} from "@ingestly/shared/schemas";

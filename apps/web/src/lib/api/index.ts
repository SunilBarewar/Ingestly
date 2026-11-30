import { accounts } from "./accounts";
import { auth } from "./auth";
import { projects } from "./projects";

export const apiClient = {
  auth,
  accounts,
  projects,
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
  CreateProjectBody,
  CredentialsBody,
  ErrorResponse,
  PaginatedResponse,
  PaginationMeta,
  ProjectData,
  ProjectListResponse,
  ProjectResponse,
  UpdateAccountBody,
  UpdateProjectBody,
} from "@ingestly/shared/schemas";

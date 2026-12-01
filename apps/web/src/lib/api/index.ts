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
  DashboardData,
  DashboardResponse,
  TimeBucket,
  ErrorResponse,
  ListEventsQuery,
  ListEventsResponse,
  PaginatedResponse,
  PaginationMeta,
  ProjectData,
  ProjectListResponse,
  ProjectResponse,
  StoredEvent,
  TimeRange,
  UpdateAccountBody,
  UpdateProjectBody,
} from "@ingestly/shared/schemas";

export { TIME_RANGES } from "@ingestly/shared/schemas";

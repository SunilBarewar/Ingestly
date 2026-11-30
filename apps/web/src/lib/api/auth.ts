import type { AckResponse, AuthResponse, CredentialsBody } from "@ingestly/shared/schemas";

import { api } from "@/lib/axios";

export const auth = {
  login: (data: CredentialsBody) =>
    api.post<AuthResponse>("/accounts/login", data).then((r) => r.data),

  register: (data: CredentialsBody) =>
    api.post<AuthResponse>("/accounts", data).then((r) => r.data),

  logout: () => api.post<AckResponse>("/accounts/logout").then((r) => r.data),
};

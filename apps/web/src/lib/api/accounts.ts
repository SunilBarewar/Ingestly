import type { AccountResponse, AckResponse, UpdateAccountBody } from "@ingestly/shared/schemas";

import { api } from "@/lib/axios";

export const accounts = {
  me: (id: string) => api.get<AccountResponse>(`/accounts/${id}`).then((r) => r.data),

  update: (id: string, data: UpdateAccountBody) =>
    api.patch<AccountResponse>(`/accounts/${id}`, data).then((r) => r.data),

  remove: (id: string) => api.delete<AckResponse>(`/accounts/${id}`).then((r) => r.data),
};

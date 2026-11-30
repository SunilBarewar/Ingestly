import { z } from "zod";

import { apiResponse } from "./response.ts";

export const CredentialsBody = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export const AuthData = z.object({
  email: z.email(),
  token: z.string(),
});

export const AuthResponse = apiResponse(AuthData);

export type CredentialsBody = z.infer<typeof CredentialsBody>;
export type AuthData = z.infer<typeof AuthData>;
export type AuthResponse = z.infer<typeof AuthResponse>;

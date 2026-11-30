import { findAccountByEmail, insertAccount } from "@ingestly/db";
import { ConflictError, ErrorCode, HttpStatus } from "@ingestly/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { Config } from "@/env.ts";
import { successResponse } from "@/utils/response.ts";
import { signAccountToken, TOKEN_TTL_SECONDS } from "@/lib/jwt.ts";
import { hashPassword } from "@/lib/password.ts";
import { ErrorResponse } from "@/schemas/error.ts";
import { AuthResponse, CredentialsBody } from "./accounts-schemas.ts";

export const createAccount: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/",
    {
      schema: {
        tags: ["accounts"],
        summary: "Create an account",
        body: CredentialsBody,
        response: {
          [HttpStatus.OK]: AuthResponse,
          [HttpStatus.CONFLICT]: ErrorResponse,
          [HttpStatus.UNPROCESSABLE_ENTITY]: ErrorResponse,
        },
      },
    },
    async (request, reply) => {
      const { email, password } = request.body;

      const existingAccount = await findAccountByEmail(email);

      if (existingAccount) {
        throw new ConflictError("Account already exists", { code: ErrorCode.ALREADY_EXISTS });
      }

      const hashedPassword = await hashPassword(password);
      const account = await insertAccount({ email, password: hashedPassword });
      const token = await signAccountToken(account.id);

      reply.setCookie("auth_token", token, {
        httpOnly: true,
        secure: Config.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: TOKEN_TTL_SECONDS,
      });

      return successResponse(reply, HttpStatus.OK, {
        message: "Account created",
        data: { email },
      });
    },
  );
};

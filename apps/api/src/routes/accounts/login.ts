import { findAccountByEmail } from "@ingestly/db";
import { ErrorCode, HttpStatus, UnauthorizedError } from "@ingestly/shared";
import bcrypt from "bcrypt";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { Config } from "@/env.ts";
import { successResponse } from "@/utils/response.ts";
import { signAccountToken, TOKEN_TTL_SECONDS } from "@/lib/jwt.ts";
import { ErrorResponse } from "@/schemas/error.ts";
import { AuthResponse, CredentialsBody } from "./accounts-schemas.ts";

// Compared against when the email is unknown so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("ingestly-dummy-password", 10);

export const login: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/login",
    {
      schema: {
        tags: ["accounts"],
        summary: "Log in — sets an HTTP-only auth cookie (valid for 7 days)",
        body: CredentialsBody,
        response: {
          [HttpStatus.OK]: AuthResponse,
          [HttpStatus.UNAUTHORIZED]: ErrorResponse,
          [HttpStatus.UNPROCESSABLE_ENTITY]: ErrorResponse,
        },
      },
    },
    async (request, reply) => {
      const { email, password } = request.body;

      const account = await findAccountByEmail(email);
      const valid = await bcrypt.compare(password, account?.password ?? DUMMY_HASH);

      if (!account || !valid) {
        throw new UnauthorizedError("Invalid email or password", { code: ErrorCode.UNAUTHORIZED });
      }

      const token = await signAccountToken(account.id);

      reply.setCookie("auth_token", token, {
        httpOnly: true,
        secure: Config.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: TOKEN_TTL_SECONDS,
      });

      return successResponse(reply, HttpStatus.OK, {
        message: "Logged in",
        data: { email },
      });
    },
  );
};

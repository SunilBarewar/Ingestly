import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { Config } from "@/env.ts";

const API_KEY_PREFIX = "sk_";

/**
 * HMAC-SHA256 with a server-side pepper (never stored in the database), so a stolen
 * `api_key_hash` column alone isn't enough to brute-force or replay a key.
 */
export function hashApiKey(apiKey: string): string {
  return createHmac("sha256", Config.API_KEY_PEPPER).update(apiKey).digest("hex");
}

// `apiKeyId` is 8 random bytes hex-encoded; the secret is base64url (which may itself contain "_").
const API_KEY_PATTERN = new RegExp(`^${API_KEY_PREFIX}([0-9a-f]{16})_[A-Za-z0-9_-]+$`);

/** Extracts the `apiKeyId` embedded in a key, or null if the key is malformed. */
export function parseApiKeyId(apiKey: string): string | null {
  return API_KEY_PATTERN.exec(apiKey)?.[1] ?? null;
}

/** Constant-time comparison of a presented key against a stored hash. */
export function verifyApiKey(apiKey: string, storedHash: string): boolean {
  const presented = Buffer.from(hashApiKey(apiKey), "hex");
  const stored = Buffer.from(storedHash, "hex");
  return presented.length === stored.length && timingSafeEqual(presented, stored);
}

/**
 * The plaintext key is shown to the user once; only the hash is stored.
 * `apiKeyId` is embedded in the key itself so a key can be looked up by id
 * before comparing hashes, and shown alongside the project without exposing the secret.
 */
export function generateApiKey(): { apiKey: string; apiKeyId: string; apiKeyHash: string } {
  const apiKeyId = randomBytes(8).toString("hex");
  const apiKey = `${API_KEY_PREFIX}${apiKeyId}_${randomBytes(24).toString("base64url")}`;
  return { apiKey, apiKeyId, apiKeyHash: hashApiKey(apiKey) };
}

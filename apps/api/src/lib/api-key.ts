import { createHash, randomBytes } from "node:crypto";

const API_KEY_PREFIX = "sk_";

/** SHA-256 is enough here: API keys are long random strings, not user-chosen passwords. */
export function hashApiKey(apiKey: string): string {
  return createHash("sha256").update(apiKey).digest("hex");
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

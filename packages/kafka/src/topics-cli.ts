import { ensureTopics } from "./admin.ts";

try {
  const { created, existing } = await ensureTopics();
  if (created.length) console.log(`Created: ${created.join(", ")}`);
  if (existing.length) console.log(`Already exist: ${existing.join(", ")}`);
} catch (error) {
  console.error("Creating topics failed:", error);
  process.exitCode = 1;
}

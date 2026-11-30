import { closeClickHouse } from "./instance.ts";
import { runMigrations } from "./migrate.ts";

try {
  const ran = await runMigrations();
  console.log(ran.length ? `Applied: ${ran.join(", ")}` : "Already up to date");
} catch (error) {
  console.error("Migration failed:", error);
  process.exitCode = 1;
} finally {
  await closeClickHouse();
}

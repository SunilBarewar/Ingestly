import { pgTable, text, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";

import { accounts } from "./accounts.ts";
import { id, timestamps } from "./columns.ts";

export const projects = pgTable(
  "projects",
  {
    id: id(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accounts.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    /** Public, non-secret identifier shown alongside the key (e.g. in a key list UI). */
    apiKeyId: varchar("api_key_id", { length: 64 }).unique(),
    apiKeyHash: text("api_key_hash").unique(),
    ...timestamps,
  },
  (table) => [uniqueIndex("projects_account_id_name_idx").on(table.accountId, table.name)],
);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

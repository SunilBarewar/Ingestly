import { and, asc, eq } from "drizzle-orm";

import { db } from "../instance.ts";
import { projects, type NewProject, type Project } from "../schema/index.ts";

export type InsertProjectInput = Pick<NewProject, "accountId" | "name" | "description">;

/**
 * Insert a new project and return the created row.
 * Throws the Postgres unique violation (23505) if the name is taken within the account.
 */
export async function insertProject(input: InsertProjectInput): Promise<Project> {
  const [project] = await db.insert(projects).values(input).returning();
  return project!;
}

/** Oldest first, so an account's default project is always the first entry. */
export async function listProjectsByAccount(accountId: string): Promise<Project[]> {
  return db
    .select()
    .from(projects)
    .where(eq(projects.accountId, accountId))
    .orderBy(asc(projects.createdAt));
}

export async function findProjectById(accountId: string, id: string): Promise<Project | undefined> {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.accountId, accountId), eq(projects.id, id)))
    .limit(1);
  return project;
}

/**
 * Look a project up by the id embedded in its API key (unique-indexed), for ingestion auth.
 * Not scoped to an account: the key itself identifies the project, and `accountId` on the
 * returned row is the tenant. The caller must still verify the key against `apiKeyHash`.
 */
export async function findProjectByApiKeyId(apiKeyId: string): Promise<Project | undefined> {
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.apiKeyId, apiKeyId))
    .limit(1);
  return project;
}

export type UpdateProjectInput = Partial<Pick<NewProject, "name" | "description">>;

/**
 * Update a project and return the new row, or undefined if it doesn't exist (or belong to the account).
 * Throws the Postgres unique violation (23505) if the new name is taken within the account.
 */
export async function updateProject(
  accountId: string,
  id: string,
  input: UpdateProjectInput,
): Promise<Project | undefined> {
  const [project] = await db
    .update(projects)
    .set(input)
    .where(and(eq(projects.accountId, accountId), eq(projects.id, id)))
    .returning();
  return project;
}

/** Returns true if a project was deleted. */
export async function deleteProject(accountId: string, id: string): Promise<boolean> {
  const deleted = await db
    .delete(projects)
    .where(and(eq(projects.accountId, accountId), eq(projects.id, id)))
    .returning({ id: projects.id });
  return deleted.length > 0;
}

/** Store the (already hashed) API key. Returns false if the project doesn't exist (or belong to the account). */
export async function setProjectApiKey(
  accountId: string,
  id: string,
  apiKeyId: string,
  apiKeyHash: string,
): Promise<boolean> {
  const updated = await db
    .update(projects)
    .set({ apiKeyId, apiKeyHash })
    .where(and(eq(projects.accountId, accountId), eq(projects.id, id)))
    .returning({ id: projects.id });
  return updated.length > 0;
}

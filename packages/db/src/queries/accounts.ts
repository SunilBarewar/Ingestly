import { eq } from "drizzle-orm";

import { db } from "../instance.ts";
import { accounts, projects, type Account, type NewAccount } from "../schema/index.ts";

const DEFAULT_PROJECT_NAME = "Default project";

/** `password` must already be hashed, this package never hashes anything. */
export type InsertAccountInput = Pick<NewAccount, "email" | "password">;

/**
 * Insert a new account together with its default project (in one transaction,
 * so an account never exists without a project) and return the created account.
 * Throws the Postgres unique violation (23505) if the email is taken.
 */
export async function insertAccount(input: InsertAccountInput): Promise<Account> {
  return db.transaction(async (tx) => {
    const [account] = await tx.insert(accounts).values(input).returning();
    await tx.insert(projects).values({ accountId: account!.id, name: DEFAULT_PROJECT_NAME });
    return account!;
  });
}

export async function findAccountByEmail(email: string): Promise<Account | undefined> {
  const [account] = await db.select().from(accounts).where(eq(accounts.email, email)).limit(1);
  return account;
}

export async function findAccountById(id: string): Promise<Account | undefined> {
  const [account] = await db.select().from(accounts).where(eq(accounts.id, id)).limit(1);
  return account;
}

/** `password` must already be hashed. Only the provided fields are changed. */
export type UpdateAccountInput = Partial<Pick<NewAccount, "email" | "password">>;

/**
 * Update an account and return the new row, or undefined if it doesn't exist.
 * Throws the Postgres unique violation (23505) if the new email is taken.
 */
export async function updateAccount(
  id: string,
  input: UpdateAccountInput,
): Promise<Account | undefined> {
  const [account] = await db.update(accounts).set(input).where(eq(accounts.id, id)).returning();
  return account;
}

/** Returns true if an account was deleted. */
export async function deleteAccount(id: string): Promise<boolean> {
  const deleted = await db
    .delete(accounts)
    .where(eq(accounts.id, id))
    .returning({ id: accounts.id });
  return deleted.length > 0;
}

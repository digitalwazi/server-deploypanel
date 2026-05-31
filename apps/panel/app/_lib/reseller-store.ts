import { hasDatabase, isDemoMode, query } from "./db";

export type Reseller = {
  name: string;
  email: string;
  packageName: string;
  clients: number;
  servers: number;
  status: string;
};

export async function listResellers(): Promise<Reseller[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      { name: "South Agency", email: "owner@south.test", packageName: "Reseller Growth", clients: 42, servers: 5, status: "active" },
      { name: "North Host", email: "admin@north.test", packageName: "Reseller Starter", clients: 12, servers: 2, status: "active" }
      ]
      : [];
  }

  return query<Reseller>(
    `SELECT name, email, package_name AS "packageName", clients, servers, status
     FROM resellers
     ORDER BY created_at DESC`
  );
}

export async function createReseller(input: Omit<Reseller, "clients" | "servers" | "status">) {
  if (!input.name || !input.email) {
    throw new Error("Name and email are required.");
  }

  if (!hasDatabase()) {
    return { ...input, status: "demo-created", source: "demo" };
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO resellers (name, email, package_name, clients, servers, status)
     VALUES ($1, $2, $3, 0, 0, 'active')
     RETURNING id`,
    [input.name, input.email, input.packageName]
  );

  return { id: rows[0]?.id, source: "postgresql" };
}

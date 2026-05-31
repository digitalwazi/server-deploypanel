import { hasDatabase, isDemoMode, query } from "./db";
import { hashPassword } from "./passwords";

export type ClientAccount = {
  name: string;
  email: string;
  status: string;
  websites: number;
};

type ClientRow = {
  name: string;
  email: string | null;
  status: string;
  websites: number;
};

export async function listClients(): Promise<ClientAccount[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      { name: "Retail Client", email: "owner@retail.test", status: "active", websites: 3 },
      { name: "Agency Client", email: "admin@agency.test", status: "active", websites: 8 }
      ]
      : [];
  }

  const rows = await query<ClientRow>(
    `SELECT
      c.name,
      c.email,
      c.status,
      COUNT(w.id)::int AS websites
    FROM clients c
    LEFT JOIN websites w ON w.client_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC`
  );

  return rows.map((row) => ({
    name: row.name,
    email: row.email ?? "",
    status: row.status,
    websites: row.websites
  }));
}

export async function createClient(input: { name: string; email: string }) {
  if (!input.name) {
    throw new Error("Client name is required.");
  }

  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    throw new Error("Valid client email is required.");
  }

  if (!hasDatabase()) {
    return { name: input.name, email: input.email, source: "demo" };
  }

  const passwordHash = input.email ? await hashPassword("ChangeMe123!") : null;

  const rows = await query<{ id: string }>(
    `INSERT INTO clients (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [input.name, input.email || null, passwordHash]
  );

  return { id: rows[0]?.id, source: "postgresql" };
}

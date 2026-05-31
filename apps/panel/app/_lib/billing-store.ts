import { hasDatabase, isDemoMode, query } from "./db";

export type HostingPlan = {
  name: string;
  price: string;
  websites: number;
  storage: string;
  databases: number;
  active: string;
};

export type Invoice = {
  number: string;
  client: string;
  amount: string;
  status: string;
  due: string;
};

export type Gateway = {
  provider: string;
  enabled: string;
};

export async function listHostingPlans(): Promise<HostingPlan[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      { name: "Starter", price: "$9.00", websites: 1, storage: "5 GB", databases: 1, active: "Yes" },
      { name: "Business", price: "$29.00", websites: 10, storage: "50 GB", databases: 10, active: "Yes" },
      { name: "Agency", price: "$79.00", websites: 100, storage: "500 GB", databases: 100, active: "Yes" }
      ]
      : [];
  }

  const rows = await query<{
    name: string;
    price_cents: number;
    currency: string;
    website_limit: number;
    storage_mb: number;
    database_limit: number;
    active: boolean;
  }>(`SELECT * FROM hosting_plans ORDER BY price_cents ASC`);

  return rows.map((row) => ({
    name: row.name,
    price: formatMoney(row.price_cents, row.currency),
    websites: row.website_limit,
    storage: `${Math.round(row.storage_mb / 1024)} GB`,
    databases: row.database_limit,
    active: row.active ? "Yes" : "No"
  }));
}

export async function createHostingPlan(input: {
  name: string;
  priceCents: number;
  currency: string;
  websiteLimit: number;
  storageMb: number;
  databaseLimit: number;
}) {
  if (!input.name) {
    throw new Error("Plan name is required.");
  }

  if (!hasDatabase()) {
    return { name: input.name, source: "demo" };
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO hosting_plans (
      name,
      price_cents,
      currency,
      website_limit,
      storage_mb,
      database_limit
    ) VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id`,
    [
      input.name,
      input.priceCents,
      input.currency,
      input.websiteLimit,
      input.storageMb,
      input.databaseLimit
    ]
  );

  return { id: rows[0]?.id, source: "postgresql" };
}

export async function listInvoices(clientId?: string): Promise<Invoice[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      { number: "INV-1001", client: "Retail Client", amount: "$29.00", status: "paid", due: "2026-06-01" },
      { number: "INV-1002", client: "Agency Client", amount: "$79.00", status: "due", due: "2026-06-05" }
      ]
      : [];
  }

  const where = clientId ? "WHERE i.client_id = $1" : "";
  const rows = await query<{
    invoice_number: string;
    client_name: string | null;
    amount_cents: number;
    currency: string;
    status: string;
    due_date: string | null;
  }>(
    `SELECT
      i.invoice_number,
      c.name AS client_name,
      i.amount_cents,
      i.currency,
      i.status,
      to_char(i.due_date, 'YYYY-MM-DD') AS due_date
    FROM invoices i
    LEFT JOIN clients c ON c.id = i.client_id
    ${where}
    ORDER BY i.created_at DESC`
    ,
    clientId ? [clientId] : []
  );

  return rows.map((row) => ({
    number: row.invoice_number,
    client: row.client_name ?? "Unknown",
    amount: formatMoney(row.amount_cents, row.currency),
    status: row.status,
    due: row.due_date ?? "No due date"
  }));
}

export async function listGateways(): Promise<Gateway[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      { provider: "stripe", enabled: "No" },
      { provider: "razorpay", enabled: "No" },
      { provider: "paypal", enabled: "No" }
      ]
      : [];
  }

  const rows = await query<{ provider: string; enabled: boolean }>(
    `SELECT provider, enabled FROM payment_gateways ORDER BY provider ASC`
  );

  return rows.map((row) => ({
    provider: row.provider,
    enabled: row.enabled ? "Yes" : "No"
  }));
}

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency
  }).format(cents / 100);
}

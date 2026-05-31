import { randomUUID } from "crypto";
import { recordAuditLog } from "./audit-log";
import { hasDatabase, isDemoMode, query } from "./db";
import { licenses as demoLicenses, type License } from "./product-data";

export type LicenseInput = {
  customer: string;
  plan: string;
  domain: string;
  maxServers: number;
  maxClients: number;
  updatesUntil: string;
  whiteLabel: boolean;
};

type LicenseRow = {
  license_key: string;
  customer_name: string;
  plan: string;
  activated_domain: string | null;
  status: string;
  max_servers: number;
  active_servers: number;
  updates_until: string;
};

export async function listOwnerLicenses(): Promise<License[]> {
  if (!hasDatabase()) {
    return isDemoMode() ? demoLicenses : [];
  }

  const rows = await query<LicenseRow>(
    `SELECT
      l.license_key,
      c.name AS customer_name,
      l.plan,
      l.activated_domain,
      l.status,
      l.max_servers,
      COALESCE(COUNT(a.id), 0)::int AS active_servers,
      to_char(l.updates_until, 'YYYY-MM-DD') AS updates_until
    FROM owner_licenses l
    JOIN owner_customers c ON c.id = l.customer_id
    LEFT JOIN owner_license_activations a ON a.license_id = l.id
    GROUP BY l.id, c.name
    ORDER BY l.created_at DESC`
  );

  return rows.map((row) => ({
    key: row.license_key,
    customer: row.customer_name,
    plan: row.plan,
    domain: row.activated_domain ?? "Not activated",
    status: toLicenseStatus(row.status),
    servers: `${row.active_servers} / ${row.max_servers}`,
    expires: row.updates_until
  }));
}

export async function createOwnerLicense(input: LicenseInput) {
  if (!hasDatabase()) {
    return {
      key: generateLicenseKey(input.plan),
      customer: input.customer,
      status: "demo-created"
    };
  }

  const customerRows = await query<{ id: string }>(
    `INSERT INTO owner_customers (name)
     VALUES ($1)
     ON CONFLICT (name) DO UPDATE SET updated_at = now()
     RETURNING id`,
    [input.customer]
  );

  const customerId = customerRows[0]?.id;
  const licenseKey = generateLicenseKey(input.plan);

  await query(
    `INSERT INTO owner_licenses (
      customer_id,
      license_key,
      plan,
      status,
      max_servers,
      max_clients,
      white_label,
      updates_until
    ) VALUES ($1, $2, $3, 'active', $4, $5, $6, $7)`,
    [
      customerId,
      licenseKey,
      input.plan,
      input.maxServers,
      input.maxClients,
      input.whiteLabel,
      input.updatesUntil
    ]
  );

  await recordAuditLog({
    action: "owner.license.create",
    targetType: "license",
    metadata: {
      licenseKey,
      customer: input.customer,
      plan: input.plan
    }
  });

  return {
    key: licenseKey,
    customer: input.customer,
    status: "created"
  };
}

export async function updateOwnerLicenseStatus(key: string, status: string) {
  const normalized = status.toLowerCase();

  if (!["active", "suspended", "expired"].includes(normalized)) {
    throw new Error("Invalid license status.");
  }

  if (!hasDatabase()) {
    return { key, status: normalized, source: "demo" };
  }

  await query(
    `UPDATE owner_licenses
     SET status = $1, updated_at = now()
     WHERE license_key = $2`,
    [normalized, key]
  );

  await recordAuditLog({
    action: "owner.license.status.update",
    targetType: "license",
    metadata: {
      key,
      status: normalized
    }
  });

  return { key, status: normalized };
}

export async function activateOwnerLicense(input: {
  licenseKey: string;
  domain: string;
  fingerprint: string;
}) {
  if (!hasDatabase()) {
    const license = demoLicenses.find((item) => item.key === input.licenseKey);
    if (!license || license.status !== "Active") {
      return null;
    }

    return {
      activationId: randomUUID(),
      license
    };
  }

  const rows = await query<{ id: string; status: string; max_servers: number }>(
    `SELECT id, status, max_servers
     FROM owner_licenses
     WHERE license_key = $1`,
    [input.licenseKey]
  );

  const license = rows[0];
  if (!license || license.status !== "active") {
    return null;
  }

  const activationRows = await query<{ id: string }>(
    `INSERT INTO owner_license_activations (
      license_id,
      activated_domain,
      server_fingerprint
    ) VALUES ($1, $2, $3)
    ON CONFLICT (license_id, server_fingerprint)
    DO UPDATE SET activated_domain = excluded.activated_domain, last_seen_at = now()
    RETURNING id`,
    [license.id, input.domain, input.fingerprint]
  );

  await query(
    `UPDATE owner_licenses
     SET activated_domain = COALESCE(activated_domain, $1), updated_at = now()
     WHERE id = $2`,
    [input.domain, license.id]
  );

  return {
    activationId: activationRows[0]?.id,
    license
  };
}

function generateLicenseKey(plan: string) {
  const prefix = plan.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4) || "PRO";
  const random = randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase();
  return `DP-${prefix}-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
}

function toLicenseStatus(status: string): License["status"] {
  if (status === "suspended") {
    return "Suspended";
  }

  if (status === "expired") {
    return "Expired";
  }

  return "Active";
}

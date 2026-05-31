import { hasDatabase, isDemoMode, query } from "./db";

export type PluginRecord = {
  name: string;
  slug: string;
  category: string;
  version: string;
  status: string;
};

const demoPlugins: PluginRecord[] = [
  { name: "Cloudflare DNS", slug: "cloudflare-dns", category: "dns", version: "0.1.0", status: "available" },
  { name: "WHMCS Bridge", slug: "whmcs-bridge", category: "billing", version: "0.1.0", status: "available" },
  { name: "WooCommerce Bridge", slug: "woocommerce-bridge", category: "billing", version: "0.1.0", status: "available" },
  { name: "Malware Scanner", slug: "malware-scanner", category: "security", version: "0.1.0", status: "installed" }
];

export async function listPluginRecords(): Promise<PluginRecord[]> {
  if (!hasDatabase()) {
    return isDemoMode() ? demoPlugins : [];
  }

  return query<PluginRecord>(
    `SELECT name, slug, category, version, status
     FROM plugins
     ORDER BY category ASC, name ASC`
  );
}

export async function updatePluginStatus(slug: string, status: string) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) {
    throw new Error("Invalid plugin slug.");
  }

  if (!["available", "installed", "disabled", "update_available"].includes(status)) {
    throw new Error("Invalid plugin status.");
  }

  if (!hasDatabase()) {
    return { slug, status, source: "demo" };
  }

  await query(
    `UPDATE plugins SET status = $1, updated_at = now() WHERE slug = $2`,
    [status, slug]
  );

  return { slug, status, source: "postgresql" };
}

import { dispatchAgentCommand } from "./agent-command";
import { hasDatabase, isDemoMode, query } from "./db";
import { servers } from "./product-data";
import { websites as demoWebsites, type Website } from "./product-data";

export type WebsiteInput = {
  domain: string;
  client?: string;
  serverId: string;
  appType: string;
  documentRoot: string;
  phpVersion?: string;
  forceHttps: boolean;
};

type WebsiteRow = {
  id: string;
  primary_domain: string;
  client_name: string | null;
  server_name: string;
  app_type: string;
  ssl_status: string | null;
  backup_status: string | null;
  status: string;
};

export async function listWebsites(clientId?: string): Promise<Website[]> {
  if (!hasDatabase()) {
    return isDemoMode() ? demoWebsites : [];
  }

  const where = clientId ? "WHERE w.client_id = $1" : "";
  const rows = await query<WebsiteRow>(
    `SELECT
      w.id,
      w.primary_domain,
      c.name AS client_name,
      s.name AS server_name,
      w.app_type,
      ssl.status AS ssl_status,
      b.status AS backup_status,
      w.status
    FROM websites w
    JOIN servers s ON s.id = w.server_id
    LEFT JOIN clients c ON c.id = w.client_id
    LEFT JOIN LATERAL (
      SELECT status
      FROM ssl_certificates
      WHERE website_id = w.id
      ORDER BY created_at DESC
      LIMIT 1
    ) ssl ON true
    LEFT JOIN LATERAL (
      SELECT status
      FROM backups
      WHERE website_id = w.id
      ORDER BY created_at DESC
      LIMIT 1
    ) b ON true
    ${where}
    ORDER BY w.created_at DESC`
    ,
    clientId ? [clientId] : []
  );

  return rows.map((row) => ({
    domain: row.primary_domain,
    client: row.client_name ?? "No client",
    server: row.server_name,
    app: row.app_type,
    ssl: row.ssl_status ?? "Not issued",
    backup: row.backup_status ?? "Not backed up",
    status: row.status
  }));
}

export async function createWebsite(input: WebsiteInput) {
  validateDomain(input.domain);
  validateDocumentRoot(input.documentRoot);

  if (!hasDatabase()) {
    const server = servers.find((item) => item.id === input.serverId) ?? servers[0];
    const command = await dispatchAgentCommand({
      operation: "nginx.site.create",
      target: input.domain,
      params: {
        domain: input.domain,
        documentRoot: input.documentRoot,
        appType: input.appType,
        phpVersion: input.phpVersion ?? "",
        forceHttps: String(input.forceHttps)
      },
      dryRun: true
    });

    return {
      id: `site_demo_${Date.now()}`,
      domain: input.domain,
      server: server?.name ?? "Demo Server",
      command,
      source: "demo"
    };
  }

  const clientId = await ensureClient(input.client);
  const rows = await query<{ id: string }>(
    `INSERT INTO websites (
      client_id,
      server_id,
      primary_domain,
      app_type,
      document_root,
      php_version,
      status
    ) VALUES ($1, $2, $3, $4, $5, $6, 'active')
    RETURNING id`,
    [
      clientId,
      input.serverId,
      input.domain,
      input.appType,
      input.documentRoot,
      input.phpVersion ?? null
    ]
  );

  await query(
    `INSERT INTO domains (website_id, hostname, kind, force_https)
     VALUES ($1, $2, 'primary', $3)`,
    [rows[0]?.id, input.domain, input.forceHttps]
  );

  const command = await dispatchAgentCommand({
    operation: "nginx.site.create",
    target: input.domain,
    params: {
      domain: input.domain,
      documentRoot: input.documentRoot,
      appType: input.appType,
      phpVersion: input.phpVersion ?? "",
      forceHttps: String(input.forceHttps)
    },
    dryRun: false
  });

  return {
    id: rows[0]?.id,
    domain: input.domain,
    command,
    source: "postgresql"
  };
}

async function ensureClient(name?: string) {
  if (!name) {
    return null;
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO clients (name)
     VALUES ($1)
     ON CONFLICT DO NOTHING
     RETURNING id`,
    [name]
  );

  if (rows[0]?.id) {
    return rows[0].id;
  }

  const existing = await query<{ id: string }>(
    `SELECT id FROM clients WHERE name = $1 LIMIT 1`,
    [name]
  );

  return existing[0]?.id ?? null;
}

function validateDomain(domain: string) {
  if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)) {
    throw new Error("Invalid domain name.");
  }
}

function validateDocumentRoot(documentRoot: string) {
  if (!documentRoot.startsWith("/var/www/")) {
    throw new Error("Document root must be inside /var/www/.");
  }

  if (documentRoot.includes("..")) {
    throw new Error("Document root cannot contain '..'.");
  }
}

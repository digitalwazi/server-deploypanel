import { dispatchAgentCommand } from "./agent-command";
import { hasDatabase, isDemoMode, query } from "./db";

export type BackupRecord = {
  website: string;
  kind: string;
  destination: string;
  size: string;
  status: string;
  created: string;
};

export type BackupInput = {
  websiteId?: string;
  domain: string;
  documentRoot: string;
  kind: string;
  destination: string;
};

export type RestoreInput = {
  domain: string;
  documentRoot: string;
  archivePath: string;
};

type BackupRow = {
  website_domain: string | null;
  kind: string;
  storage_path: string | null;
  size_bytes: number | null;
  status: string;
  created_at: string;
};

export async function listBackups(clientId?: string): Promise<BackupRecord[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      {
        website: "demo-store.com",
        kind: "full",
        destination: "local",
        size: "824 MB",
        status: "completed",
        created: "Today 02:00"
      },
      {
        website: "agency-crm.in",
        kind: "database",
        destination: "local",
        size: "92 MB",
        status: "completed",
        created: "Today 03:30"
      }
      ]
      : [];
  }

  const where = clientId ? "WHERE w.client_id = $1" : "";
  const rows = await query<BackupRow>(
    `SELECT
      w.primary_domain AS website_domain,
      b.kind,
      b.storage_path,
      b.size_bytes,
      b.status,
      to_char(b.created_at, 'YYYY-MM-DD HH24:MI') AS created_at
    FROM backups b
    LEFT JOIN websites w ON w.id = b.website_id
    ${where}
    ORDER BY b.created_at DESC`
    ,
    clientId ? [clientId] : []
  );

  return rows.map((row) => ({
    website: row.website_domain ?? "Unknown",
    kind: row.kind,
    destination: row.storage_path ?? "local",
    size: row.size_bytes ? `${Math.round(row.size_bytes / 1024 / 1024)} MB` : "Pending",
    status: row.status,
    created: row.created_at
  }));
}

export async function runBackup(input: BackupInput) {
  validateDomain(input.domain);
  validateDocumentRoot(input.documentRoot);

  if (!hasDatabase()) {
    const command = await dispatchAgentCommand({
      operation: "backup.website.run",
      target: input.domain,
      params: {
        domain: input.domain,
        documentRoot: input.documentRoot,
        kind: input.kind,
        destination: input.destination
      },
      dryRun: true
    });

    return {
      domain: input.domain,
      command,
      source: "demo"
    };
  }

  const websiteRows = await query<{ id: string }>(
    `SELECT id FROM websites WHERE primary_domain = $1 OR id::text = $2 LIMIT 1`,
    [input.domain, input.websiteId ?? ""]
  );
  const websiteId = websiteRows[0]?.id ?? null;

  const rows = await query<{ id: string }>(
    `INSERT INTO backups (website_id, kind, status, storage_path)
     VALUES ($1, $2, 'running', $3)
     RETURNING id`,
    [websiteId, input.kind, input.destination]
  );

  const command = await dispatchAgentCommand({
    operation: "backup.website.run",
    target: input.domain,
    params: {
      domain: input.domain,
      documentRoot: input.documentRoot,
      kind: input.kind,
      destination: input.destination
    },
    dryRun: false
  });

  await query(
    `UPDATE backups
     SET status = $1
     WHERE id = $2`,
    [command.status === "completed" ? "completed" : "pending", rows[0]?.id]
  );

  return {
    id: rows[0]?.id,
    domain: input.domain,
    command,
    source: "postgresql"
  };
}

export async function restoreBackup(input: RestoreInput) {
  validateDomain(input.domain);
  validateDocumentRoot(input.documentRoot);

  if (!input.archivePath.startsWith("/var/backups/deploypanel/") || input.archivePath.includes("..")) {
    throw new Error("Archive path must stay inside /var/backups/deploypanel.");
  }

  const command = await dispatchAgentCommand({
    operation: "backup.website.restore",
    target: input.domain,
    params: {
      domain: input.domain,
      documentRoot: input.documentRoot,
      archivePath: input.archivePath
    },
    dryRun: !hasDatabase()
  });

  return {
    domain: input.domain,
    command,
    source: hasDatabase() ? "postgresql" : "demo"
  };
}

function validateDomain(domain: string) {
  if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)) {
    throw new Error("Invalid domain name.");
  }
}

function validateDocumentRoot(documentRoot: string) {
  if (!documentRoot.startsWith("/var/www/") || documentRoot.includes("..")) {
    throw new Error("Document root must stay inside /var/www.");
  }
}

import { dispatchAgentCommand } from "./agent-command";
import { hasDatabase, isDemoMode, query } from "./db";

export type ManagedDatabase = {
  name: string;
  user: string;
  engine: string;
  server: string;
  status: string;
  website: string;
};

export type DatabaseInput = {
  serverId: string;
  websiteId?: string;
  engine: string;
  name: string;
  user: string;
  password: string;
};

type DatabaseRow = {
  name: string;
  engine: string;
  status: string;
  server_name: string;
  website_domain: string | null;
};

export async function listDatabases(): Promise<ManagedDatabase[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      {
        name: "demo_store_wp",
        user: "demo_store_user",
        engine: "mysql",
        server: "Mumbai Web Node",
        status: "active",
        website: "demo-store.com"
      },
      {
        name: "agency_crm",
        user: "agency_crm_user",
        engine: "mysql",
        server: "Client Apps Node",
        status: "active",
        website: "agency-crm.in"
      }
      ]
      : [];
  }

  const rows = await query<DatabaseRow>(
    `SELECT
      d.name,
      d.engine,
      d.status,
      s.name AS server_name,
      w.primary_domain AS website_domain
    FROM databases d
    JOIN servers s ON s.id = d.server_id
    LEFT JOIN websites w ON w.id = d.website_id
    ORDER BY d.created_at DESC`
  );

  return rows.map((row) => ({
    name: row.name,
    user: `${row.name}_user`,
    engine: row.engine,
    server: row.server_name,
    status: row.status,
    website: row.website_domain ?? "Unassigned"
  }));
}

export async function createDatabase(input: DatabaseInput) {
  validateSqlIdentifier(input.name, "Database name");
  validateSqlIdentifier(input.user, "Database user");

  if (!input.password || input.password.length < 12) {
    throw new Error("Database password must be at least 12 characters.");
  }

  if (!hasDatabase()) {
    const command = await dispatchAgentCommand({
      operation: "database.mysql.create",
      target: input.name,
      params: {
        databaseName: input.name,
        databaseUser: input.user,
        databasePassword: input.password,
        engine: input.engine
      },
      dryRun: true
    });

    return {
      name: input.name,
      command,
      source: "demo"
    };
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO databases (
      server_id,
      website_id,
      engine,
      name,
      status
    ) VALUES ($1, NULLIF($2, '')::uuid, $3, $4, 'active')
    RETURNING id`,
    [input.serverId, input.websiteId ?? "", input.engine, input.name]
  );

  const command = await dispatchAgentCommand({
    operation: "database.mysql.create",
    target: input.name,
    params: {
      databaseName: input.name,
      databaseUser: input.user,
      databasePassword: input.password,
      engine: input.engine
    },
    dryRun: false
  });

  return {
    id: rows[0]?.id,
    name: input.name,
    command,
    source: "postgresql"
  };
}

function validateSqlIdentifier(value: string, label: string) {
  if (!/^[a-zA-Z0-9_]{1,48}$/.test(value)) {
    throw new Error(`${label} must use only letters, numbers, and underscores.`);
  }
}

import { randomBytes } from "crypto";
import { hasDatabase, isDemoMode, query } from "./db";
import { servers as demoServers, type Server } from "./product-data";

export type ServerInput = {
  name: string;
  publicIp: string;
  provider?: string;
  region?: string;
  osName?: string;
  maxWebsites?: number;
};

export type EnrollmentInput = {
  token: string;
  hostname: string;
  publicIp: string;
  osName: string;
  arch: string;
  agentVersion: string;
  fingerprint: string;
};

type ServerRow = {
  id: string;
  name: string;
  public_ip: string;
  provider: string | null;
  region: string | null;
  os_name: string | null;
  status: string;
  max_websites: number;
  agent_version: string | null;
  last_seen_at: string | null;
};

type EnrollmentRow = {
  id: string;
  token: string;
  server_id: string;
  expires_at: string;
};

export async function listServers(): Promise<Server[]> {
  if (!hasDatabase()) {
    return isDemoMode() ? demoServers : [];
  }

  const rows = await query<ServerRow>(
    `SELECT
      s.id,
      s.name,
      s.public_ip::text,
      s.provider,
      s.region,
      s.os_name,
      s.status,
      s.max_websites,
      a.version AS agent_version,
      a.last_seen_at::text
    FROM servers s
    LEFT JOIN LATERAL (
      SELECT version, last_seen_at
      FROM server_agents
      WHERE server_id = s.id
      ORDER BY created_at DESC
      LIMIT 1
    ) a ON true
    ORDER BY s.created_at DESC`
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    ip: row.public_ip,
    provider: row.provider ?? "Custom",
    region: row.region ?? "unknown",
    status: toServerStatus(row.status),
    sites: 0,
    cpu: "0%",
    ram: "0%",
    disk: "0%",
    agentVersion: row.agent_version ?? "not enrolled"
  }));
}

export async function createServer(input: ServerInput) {
  if (!hasDatabase()) {
    return {
      id: `srv_demo_${Date.now()}`,
      token: createEnrollmentToken(),
      source: "demo"
    };
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO servers (
      name,
      public_ip,
      provider,
      region,
      os_name,
      status,
      max_websites
    ) VALUES ($1, $2, $3, $4, $5, 'pending', $6)
    RETURNING id`,
    [
      input.name,
      input.publicIp,
      input.provider ?? null,
      input.region ?? null,
      input.osName ?? null,
      input.maxWebsites ?? 0
    ]
  );

  const serverId = rows[0]?.id;
  const token = createEnrollmentToken();

  await query(
    `INSERT INTO server_enrollment_tokens (server_id, token, expires_at)
     VALUES ($1, $2, now() + interval '24 hours')`,
    [serverId, token]
  );

  return {
    id: serverId,
    token,
    source: "postgresql"
  };
}

export async function createEnrollmentTokenForServer(serverId: string) {
  const token = createEnrollmentToken();

  if (!hasDatabase()) {
    return { serverId, token, source: "demo" };
  }

  await query(
    `INSERT INTO server_enrollment_tokens (server_id, token, expires_at)
     VALUES ($1, $2, now() + interval '24 hours')`,
    [serverId, token]
  );

  return { serverId, token, source: "postgresql" };
}

export async function enrollAgent(input: EnrollmentInput) {
  if (!hasDatabase()) {
    return {
      serverId: "srv_demo_enrolled",
      sharedSecret: createEnrollmentToken(),
      source: "demo"
    };
  }

  const enrollmentRows = await query<EnrollmentRow>(
    `SELECT id, token, server_id, expires_at::text
     FROM server_enrollment_tokens
     WHERE token = $1
       AND used_at IS NULL
       AND expires_at > now()
     LIMIT 1`,
    [input.token]
  );

  const enrollment = enrollmentRows[0];
  if (!enrollment) {
    return null;
  }

  const sharedSecret = createEnrollmentToken();

  await query(
    `INSERT INTO server_agents (
      server_id,
      version,
      endpoint_url,
      fingerprint,
      shared_secret_hash,
      last_seen_at,
      status
    ) VALUES ($1, $2, $3, $4, crypt($5, gen_salt('bf')), now(), 'online')
    ON CONFLICT (server_id, fingerprint)
    DO UPDATE SET
      version = excluded.version,
      shared_secret_hash = excluded.shared_secret_hash,
      last_seen_at = now(),
      status = 'online'`,
    [
      enrollment.server_id,
      input.agentVersion,
      `http://${input.publicIp}:7816`,
      input.fingerprint,
      sharedSecret
    ]
  );

  await query(
    `UPDATE servers
     SET status = 'online',
         public_ip = $1,
         os_name = $2,
         updated_at = now()
     WHERE id = $3`,
    [input.publicIp, input.osName, enrollment.server_id]
  );

  await query(
    `UPDATE server_enrollment_tokens
     SET used_at = now()
     WHERE id = $1`,
    [enrollment.id]
  );

  return {
    serverId: enrollment.server_id,
    sharedSecret,
    source: "postgresql"
  };
}

function createEnrollmentToken() {
  return `dpen_${randomBytes(24).toString("base64url")}`;
}

function toServerStatus(status: string): Server["status"] {
  if (status === "offline") {
    return "Offline";
  }

  if (status === "attention" || status === "pending") {
    return "Attention";
  }

  return "Online";
}

import { hasDatabase, query } from "./db";

export type AuditInput = {
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
};

const memoryAuditLog: AuditInput[] = [];

export async function recordAuditLog(input: AuditInput) {
  if (!hasDatabase()) {
    memoryAuditLog.unshift(input);
    memoryAuditLog.splice(100);
    return;
  }

  await query(
    `INSERT INTO activity_logs (action, target_type, target_id, metadata)
     VALUES ($1, $2, NULLIF($3, '')::uuid, $4::jsonb)`,
    [
      input.action,
      input.targetType ?? null,
      input.targetId ?? "",
      JSON.stringify(input.metadata ?? {})
    ]
  );
}

export async function listAuditLogs() {
  if (!hasDatabase()) {
    return memoryAuditLog.map((entry, index) => ({
      id: index + 1,
      action: entry.action,
      target: entry.targetType ?? "system",
      metadata: JSON.stringify(entry.metadata ?? {}),
      created: "Demo session"
    }));
  }

  return query<{
    id: number;
    action: string;
    target_type: string | null;
    metadata: Record<string, unknown>;
    created_at: string;
  }>(
    `SELECT
      id,
      action,
      target_type,
      metadata,
      to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
    FROM activity_logs
    ORDER BY created_at DESC
    LIMIT 100`
  );
}

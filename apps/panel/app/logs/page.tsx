import { AppShell } from "../_components/AppShell";
import { listAuditLogs } from "../_lib/audit-log";

export const dynamic = "force-dynamic";

export default async function LogsPage() {
  const logs = await listAuditLogs();

  return (
    <AppShell
      activeHref="/logs"
      title="Logs"
      subtitle="Audit logs for sensitive panel and agent operations."
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Activity Logs</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Action</th>
                <th>Target</th>
                <th>Metadata</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>{log.action}</td>
                  <td>{"target" in log ? log.target : log.target_type}</td>
                  <td>
                    <code>
                      {"metadata" in log && typeof log.metadata === "string"
                        ? log.metadata
                        : JSON.stringify(log.metadata ?? {})}
                    </code>
                  </td>
                  <td>{"created" in log ? log.created : log.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

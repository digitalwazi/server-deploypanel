import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listBackups } from "../_lib/backup-store";
import { websites } from "../_lib/product-data";
import { restoreBackupAction, runBackupAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function BackupsPage() {
  const backups = await listBackups();

  return (
    <AppShell
      activeHref="/backups"
      title="Backups"
      subtitle="Run local website backups with restore points before risky changes."
      actions={
        <>
          <Link className="button" href="/settings">
            Storage Settings
          </Link>
          <Link className="button primary" href="/backups?action=run">
            Run Backup
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Backup History</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Website</th>
                <th>Kind</th>
                <th>Destination</th>
                <th>Size</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {backups.map((backup) => (
                <tr key={`${backup.website}-${backup.created}`}>
                  <td>{backup.website}</td>
                  <td>{backup.kind}</td>
                  <td>{backup.destination}</td>
                  <td>{backup.size}</td>
                  <td>
                    <span className="status">{backup.status}</span>
                  </td>
                  <td>{backup.created}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Run Website Backup</h2>
          <span className="status">tar.gz archive</span>
        </div>
        <form action={runBackupAction} className="form-grid">
          <label>
            Website
            <select name="domain">
              {websites.map((website) => (
                <option key={website.domain} value={website.domain}>
                  {website.domain}
                </option>
              ))}
            </select>
          </label>
          <label>
            Document root
            <input defaultValue="/var/www/example.com/public" name="documentRoot" />
          </label>
          <label>
            Kind
            <select defaultValue="full" name="kind">
              <option value="full">Full files</option>
              <option value="files">Files only</option>
            </select>
          </label>
          <label>
            Destination
            <input defaultValue="local" name="destination" />
          </label>
          <button className="button primary" type="submit">
            Run Backup
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Restore Backup</h2>
          <span className="status warning">Destructive</span>
        </div>
        <form action={restoreBackupAction} className="form-grid">
          <label>
            Website
            <select name="domain">
              {websites.map((website) => (
                <option key={website.domain} value={website.domain}>
                  {website.domain}
                </option>
              ))}
            </select>
          </label>
          <label>
            Document root
            <input defaultValue="/var/www/example.com/public" name="documentRoot" />
          </label>
          <label>
            Archive path
            <input
              defaultValue="/var/backups/deploypanel/example.com-full.tar.gz"
              name="archivePath"
            />
          </label>
          <button className="button" type="submit">
            Restore Backup
          </button>
        </form>
      </section>
    </AppShell>
  );
}

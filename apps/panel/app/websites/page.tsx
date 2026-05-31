import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listServers } from "../_lib/server-store";
import { listWebsites } from "../_lib/website-store";
import { createWebsiteAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function WebsitesPage() {
  const [websites, servers] = await Promise.all([listWebsites(), listServers()]);
  const defaultServer = servers[0];

  return (
    <AppShell
      activeHref="/websites"
      title="Websites"
      subtitle="Create sites, assign domains, generate Nginx configs, and prepare SSL/deploy workflows."
      actions={
        <>
          <Link className="button" href="/domains">
            Domains
          </Link>
          <Link className="button primary" href="/websites?action=new">
            Add Website
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Hosted Websites</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Domain</th>
                <th>Client</th>
                <th>Server</th>
                <th>App</th>
                <th>SSL</th>
                <th>Backup</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {websites.map((website) => (
                <tr key={website.domain}>
                  <td>
                    <strong>{website.domain}</strong>
                  </td>
                  <td>{website.client}</td>
                  <td>{website.server}</td>
                  <td>{website.app}</td>
                  <td>{website.ssl}</td>
                  <td>{website.backup}</td>
                  <td>
                    <span className="status">{website.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Create Website</h2>
            <span className="status">Nginx command</span>
          </div>
          <form action={createWebsiteAction} className="form-grid">
            <label>
              Domain
              <input name="domain" placeholder="example.com" />
            </label>
            <label>
              Client
              <input name="client" placeholder="Client name" />
            </label>
            <label>
              Server
              <select defaultValue={defaultServer?.id} name="serverId">
                {servers.map((server) => (
                  <option key={server.id} value={server.id}>
                    {server.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              App type
              <select defaultValue="php" name="appType">
                <option value="php">PHP</option>
                <option value="static">Static HTML</option>
                <option value="node">Node reverse proxy</option>
                <option value="laravel">Laravel</option>
                <option value="wordpress">WordPress</option>
              </select>
            </label>
            <label>
              Document root
              <input
                defaultValue="/var/www/example.com/public"
                name="documentRoot"
              />
            </label>
            <label>
              PHP version
              <input defaultValue="8.3" name="phpVersion" />
            </label>
            <label className="checkbox-label">
              <input defaultChecked name="forceHttps" type="checkbox" />
              Force HTTPS
            </label>
            <button className="button primary" type="submit">
              Create Website
            </button>
          </form>
        </section>

        <aside className="panel">
          <div className="panel-head">
            <h2>Execution Flow</h2>
            <span className="status info">Safe path</span>
          </div>
          <div className="feature-grid">
            <div className="feature">
              <strong>1. Validate</strong>
              <span>Domain and document root are checked before dispatch.</span>
            </div>
            <div className="feature">
              <strong>2. Save</strong>
              <span>Website and domain records are stored in PostgreSQL.</span>
            </div>
            <div className="feature">
              <strong>3. Generate</strong>
              <span>Agent writes a controlled Nginx config template.</span>
            </div>
            <div className="feature">
              <strong>4. Reload</strong>
              <span>Agent tests Nginx before reloading the service.</span>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

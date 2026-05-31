import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listDatabases } from "../_lib/database-store";
import { listServers } from "../_lib/server-store";
import { createDatabaseAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function DatabasesPage() {
  const [databases, servers] = await Promise.all([listDatabases(), listServers()]);

  return (
    <AppShell
      activeHref="/databases"
      title="Databases"
      subtitle="Create MySQL/MariaDB databases and users through the managed server agent."
      actions={
        <>
          <Link className="button" href="/backups">
            Backup DB
          </Link>
          <Link className="button primary" href="/databases?action=new">
            Create Database
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Managed Databases</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>User</th>
                <th>Engine</th>
                <th>Server</th>
                <th>Website</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {databases.map((database) => (
                <tr key={database.name}>
                  <td>
                    <code>{database.name}</code>
                  </td>
                  <td>
                    <code>{database.user}</code>
                  </td>
                  <td>{database.engine}</td>
                  <td>{database.server}</td>
                  <td>{database.website}</td>
                  <td>
                    <span className="status">{database.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Create Database</h2>
          <span className="status">MySQL command</span>
        </div>
        <form action={createDatabaseAction} className="form-grid">
          <label>
            Server
            <select name="serverId">
              {servers.map((server) => (
                <option key={server.id} value={server.id}>
                  {server.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Engine
            <select defaultValue="mysql" name="engine">
              <option value="mysql">MySQL</option>
              <option value="mariadb">MariaDB</option>
            </select>
          </label>
          <label>
            Database name
            <input name="name" placeholder="client_site_db" />
          </label>
          <label>
            Database user
            <input name="user" placeholder="client_site_user" />
          </label>
          <label>
            Password
            <input name="password" placeholder="Minimum 12 characters" />
          </label>
          <button className="button primary" type="submit">
            Create Database
          </button>
        </form>
      </section>
    </AppShell>
  );
}

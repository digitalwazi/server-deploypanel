import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listServers } from "../_lib/server-store";
import { createServerAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ServersPage() {
  const servers = await listServers();

  return (
    <AppShell
      activeHref="/servers"
      title="Servers"
      subtitle="Enroll VPS and dedicated servers, monitor agent health, and prepare control operations."
      actions={
        <>
          <Link className="button" href="/logs">
            View Logs
          </Link>
          <Link className="button primary" href="/servers?action=new">
            Connect Server
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Managed Servers</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Server</th>
                <th>Provider</th>
                <th>Region</th>
                <th>Status</th>
                <th>Sites</th>
                <th>CPU</th>
                <th>RAM</th>
                <th>Disk</th>
                <th>Agent</th>
              </tr>
            </thead>
            <tbody>
              {servers.map((server) => (
                <tr key={server.id}>
                  <td>
                    <span className="server-name">
                      <strong>{server.name}</strong>
                      <small>{server.ip}</small>
                    </span>
                  </td>
                  <td>{server.provider}</td>
                  <td>{server.region}</td>
                  <td>
                    <span
                      className={
                        server.status === "Online"
                          ? "status"
                          : server.status === "Offline"
                            ? "status danger"
                            : "status warning"
                      }
                    >
                      {server.status}
                    </span>
                  </td>
                  <td>{server.sites}</td>
                  <td>{server.cpu}</td>
                  <td>{server.ram}</td>
                  <td>{server.disk}</td>
                  <td>{server.agentVersion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Add Server</h2>
            <span className="status">Creates enrollment token</span>
          </div>
          <form action={createServerAction} className="form-grid">
            <label>
              Server name
              <input name="name" placeholder="Mumbai Web Node" />
            </label>
            <label>
              Public IP
              <input name="publicIp" placeholder="139.59.42.18" />
            </label>
            <label>
              Provider
              <input name="provider" placeholder="Hetzner, DO, Vultr" />
            </label>
            <label>
              Region
              <input name="region" placeholder="blr1" />
            </label>
            <label>
              OS
              <input defaultValue="Ubuntu 24.04" name="osName" />
            </label>
            <label>
              Website limit
              <input defaultValue="0" name="maxWebsites" />
            </label>
            <button className="button primary" type="submit">
              Create Enrollment
            </button>
          </form>
        </section>

        <aside className="panel">
          <div className="panel-head">
            <h2>Agent Install Command</h2>
            <span className="status info">Shown per server</span>
          </div>
          <div className="command-box">
            <code>
              curl -fsSL https://get.deploypanel.com/agent.sh | sudo bash -s -- --panel {process.env.DEPLOYPANEL_APP_URL ?? "https://panel.customer.com"} --token ENROLL_TOKEN
            </code>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

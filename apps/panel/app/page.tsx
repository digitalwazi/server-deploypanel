import Link from "next/link";
import { AppShell } from "./_components/AppShell";
import { alerts, metrics, servers } from "./_lib/product-data";

export default function DashboardPage() {
  return (
    <AppShell
      activeHref="/"
      title="Server Dashboard"
      subtitle="panel.deploypanel.test · Agency license · 8 of 10 servers active"
      actions={
        <>
          <Link className="button" href="/websites?action=new">
            Add Website
          </Link>
          <Link className="button" href="/servers?action=enroll">
            Connect Server
          </Link>
          <Link className="button primary" href="/git-deploy?action=new">
            Deploy App
          </Link>
        </>
      }
    >
          <div className="metrics">
            {metrics.map((metric) => (
              <article className="metric" key={metric.label}>
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
                <div className="meter" aria-hidden="true">
                  <div style={{ width: `${metric.width}%` }} />
                </div>
              </article>
            ))}
          </div>

          <div className="grid">
            <section className="panel">
              <div className="panel-head">
                <h2>Managed Servers</h2>
                <button className="button">Enroll Agent</button>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Server</th>
                      <th>Status</th>
                      <th>Sites</th>
                      <th>CPU</th>
                      <th>RAM</th>
                      <th>Disk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {servers.map((server) => (
                      <tr key={server.ip}>
                        <td>
                          <span className="server-name">
                            <strong>{server.name}</strong>
                            <small>{server.ip}</small>
                          </span>
                        </td>
                        <td>
                          <span
                            className={
                              server.status === "Online"
                                ? "status"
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <aside className="stack">
              <section className="panel">
                <div className="panel-head">
                  <h2>License Control</h2>
                  <span className="status">Active</span>
                </div>
                <div className="license-box">
                  <div className="license-row">
                    <span>Plan</span>
                    <strong>Agency</strong>
                  </div>
                  <div className="license-row">
                    <span>Servers</span>
                    <strong>8 / 10</strong>
                  </div>
                  <div className="license-row">
                    <span>Update access</span>
                    <strong>Valid</strong>
                  </div>
                </div>
              </section>

              <section className="panel">
                <div className="panel-head">
                  <h2>Alerts</h2>
                  <button className="button">View Logs</button>
                </div>
                <div className="stack">
                  {alerts.map((alert) => (
                    <div className="alert" key={alert.title}>
                      <span className={`status ${alert.tone}`}>
                        {alert.tone}
                      </span>
                      <strong>{alert.title}</strong>
                      <span>{alert.detail}</span>
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>
    </AppShell>
  );
}

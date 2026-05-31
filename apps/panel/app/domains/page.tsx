import { AppShell } from "../_components/AppShell";
import { listDnsRecords } from "../_lib/dns-store";

export const dynamic = "force-dynamic";

export default async function DomainsPage() {
  const records = await listDnsRecords();

  return (
    <AppShell activeHref="/domains" title="DNS & Domains" subtitle="Manage DNS records, aliases, and pointing checks.">
      <section className="panel">
        <div className="panel-head">
          <h2>DNS Records</h2>
          <span className="status info">{process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Domain</th>
                <th>Type</th>
                <th>Name</th>
                <th>Value</th>
                <th>TTL</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={`${record.domain}-${record.type}-${record.name}`}>
                  <td>{record.domain}</td>
                  <td><code>{record.type}</code></td>
                  <td>{record.name}</td>
                  <td><code>{record.value}</code></td>
                  <td>{record.ttl}</td>
                  <td><span className="status">{record.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

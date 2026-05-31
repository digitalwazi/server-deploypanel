import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listClients } from "../_lib/client-store";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await listClients();

  return (
    <AppShell
      activeHref="/clients"
      title="Clients"
      subtitle="Manage client accounts, ownership, and permissions."
      actions={
        <>
          <Link className="button" href="/plans">
            Plans
          </Link>
          <Link className="button primary" href="/clients?action=new">
            Add Client
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Client Accounts</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Websites</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.name}>
                  <td>{client.name}</td>
                  <td>{client.email}</td>
                  <td>{client.websites}</td>
                  <td>
                    <span className="status">{client.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

import Link from "next/link";
import { listBackups } from "../_lib/backup-store";
import { listDeployments } from "../_lib/deploy-store";
import { listInvoices } from "../_lib/billing-store";
import { requireClientSession } from "../_lib/client-auth";
import { listWebsites } from "../_lib/website-store";

export const dynamic = "force-dynamic";

export default async function ClientPortalPage() {
  const session = await requireClientSession();
  const [websites, deployments, backups, invoices] = await Promise.all([
    listWebsites(session.clientId),
    listDeployments(session.clientId),
    listBackups(session.clientId),
    listInvoices(session.clientId)
  ]);

  return (
    <main className="client-portal">
      <header className="client-header">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark">DP</span>
          <span>DeployPanel</span>
        </Link>
        <span className="status">Client</span>
      </header>

      <section className="panel">
        <div className="panel-head">
          <h1>Client Portal</h1>
          <span className="status info">{session.email}</span>
        </div>
        <div className="feature-grid">
          <div className="feature">
            <strong>Websites</strong>
            <span>View assigned websites and SSL status.</span>
          </div>
          <div className="feature">
            <strong>Deployments</strong>
            <span>Run allowed deployments for assigned projects.</span>
          </div>
          <div className="feature">
            <strong>Backups</strong>
            <span>Run and request restores based on permissions.</span>
          </div>
          <div className="feature">
            <strong>Invoices</strong>
            <span>Review billing history and due invoices.</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>Websites</h2><span className="status">{websites.length}</span></div>
        <div className="table-wrap"><table><thead><tr><th>Domain</th><th>App</th><th>SSL</th><th>Status</th></tr></thead><tbody>{websites.map((site) => <tr key={site.domain}><td>{site.domain}</td><td>{site.app}</td><td>{site.ssl}</td><td>{site.status}</td></tr>)}</tbody></table></div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>Deployments</h2><span className="status">{deployments.length}</span></div>
        <div className="table-wrap"><table><thead><tr><th>Domain</th><th>Branch</th><th>Status</th><th>Deployed</th></tr></thead><tbody>{deployments.map((deployment) => <tr key={`${deployment.domain}-${deployment.repository}`}><td>{deployment.domain}</td><td>{deployment.branch}</td><td>{deployment.status}</td><td>{deployment.deployedAt}</td></tr>)}</tbody></table></div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>Backups</h2><span className="status">{backups.length}</span></div>
        <div className="table-wrap"><table><thead><tr><th>Website</th><th>Kind</th><th>Status</th><th>Created</th></tr></thead><tbody>{backups.map((backup) => <tr key={`${backup.website}-${backup.created}`}><td>{backup.website}</td><td>{backup.kind}</td><td>{backup.status}</td><td>{backup.created}</td></tr>)}</tbody></table></div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>Invoices</h2><span className="status">{invoices.length}</span></div>
        <div className="table-wrap"><table><thead><tr><th>Invoice</th><th>Amount</th><th>Status</th><th>Due</th></tr></thead><tbody>{invoices.map((invoice) => <tr key={invoice.number}><td>{invoice.number}</td><td>{invoice.amount}</td><td>{invoice.status}</td><td>{invoice.due}</td></tr>)}</tbody></table></div>
      </section>
    </main>
  );
}

import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listGateways, listInvoices } from "../_lib/billing-store";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const [invoices, gateways] = await Promise.all([listInvoices(), listGateways()]);

  return (
    <AppShell
      activeHref="/billing"
      title="Billing"
      subtitle="Invoices and payment gateway configuration."
      actions={
        <>
          <Link className="button" href="/plans">
            Plans
          </Link>
          <Link className="button primary" href="/billing?action=invoice">
            Create Invoice
          </Link>
        </>
      }
    >
      <div className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Invoices</h2>
            <span className="status info">
              {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
            </span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Client</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Due</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.number}>
                    <td>
                      <code>{invoice.number}</code>
                    </td>
                    <td>{invoice.client}</td>
                    <td>{invoice.amount}</td>
                    <td>
                      <span className={invoice.status === "paid" ? "status" : "status warning"}>
                        {invoice.status}
                      </span>
                    </td>
                    <td>{invoice.due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="panel">
          <div className="panel-head">
            <h2>Gateways</h2>
            <span className="status warning">Configure secrets</span>
          </div>
          <div className="feature-grid">
            {gateways.map((gateway) => (
              <div className="feature" key={gateway.provider}>
                <strong>{gateway.provider}</strong>
                <span>Enabled: {gateway.enabled}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

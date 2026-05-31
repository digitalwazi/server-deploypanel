import Link from "next/link";
import { AppShell } from "../../_components/AppShell";
import { requireOwnerSession } from "../../_lib/auth";
import { listOwnerLicenses } from "../../_lib/license-store";

export default async function OwnerCustomersPage() {
  await requireOwnerSession();
  const licenses = await listOwnerLicenses();

  return (
    <AppShell
      activeHref="/owner/customers"
      title="Customers"
      subtitle="People and companies who purchased DeployPanel from you."
      actions={
        <>
          <Link className="button" href="/owner/licenses">
            Licenses
          </Link>
          <Link className="button primary" href="/owner/customers?action=new">
            Add Customer
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Customer Accounts</h2>
          <span className="status info">Private CRM</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Panel Domain</th>
                <th>Plan</th>
                <th>License</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {licenses.map((license) => (
                <tr key={license.key}>
                  <td>{license.customer}</td>
                  <td>{license.domain}</td>
                  <td>{license.plan}</td>
                  <td>
                    <code>{license.key}</code>
                  </td>
                  <td>
                    <span
                      className={
                        license.status === "Active" ? "status" : "status warning"
                      }
                    >
                      {license.status}
                    </span>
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

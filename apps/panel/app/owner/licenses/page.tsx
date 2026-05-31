import Link from "next/link";
import { AppShell } from "../../_components/AppShell";
import { requireOwnerSession } from "../../_lib/auth";
import { listOwnerLicenses } from "../../_lib/license-store";
import { createLicenseAction, updateLicenseStatusAction } from "./actions";

export default async function OwnerLicensesPage() {
  await requireOwnerSession();
  const licenses = await listOwnerLicenses();

  return (
    <AppShell
      activeHref="/owner/licenses"
      title="License Manager"
      subtitle="Generate, suspend, reactivate, and audit licenses for customers who buy DeployPanel."
      actions={
        <>
          <Link className="button" href="/owner/customers">
            Customers
          </Link>
          <Link className="button primary" href="/owner/licenses?action=new">
            Generate License
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Licenses</h2>
          <span className="status info">Owner only</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>License Key</th>
                <th>Customer</th>
                <th>Plan</th>
                <th>Domain</th>
                <th>Servers</th>
                <th>Updates Until</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {licenses.map((license) => (
                <tr key={license.key}>
                  <td>
                    <code>{license.key}</code>
                  </td>
                  <td>{license.customer}</td>
                  <td>{license.plan}</td>
                  <td>{license.domain}</td>
                  <td>{license.servers}</td>
                  <td>{license.expires}</td>
                  <td>
                    <span
                      className={
                        license.status === "Active" ? "status" : "status warning"
                      }
                    >
                      {license.status}
                    </span>
                  </td>
                  <td>
                    <form action={updateLicenseStatusAction} className="inline-actions">
                      <input name="licenseKey" type="hidden" value={license.key} />
                      <button
                        className="button"
                        name="status"
                        type="submit"
                        value={license.status === "Active" ? "suspended" : "active"}
                      >
                        {license.status === "Active" ? "Suspend" : "Activate"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Generate License Flow</h2>
        </div>
        <form action={createLicenseAction} className="form-grid">
          <label>
            Customer name
            <input name="customer" placeholder="ABC Hosting" />
          </label>
          <label>
            Plan
            <select defaultValue="agency" name="plan">
              <option value="regular">Regular</option>
              <option value="agency">Agency</option>
              <option value="developer">Developer</option>
            </select>
          </label>
          <label>
            Panel domain
            <input name="domain" placeholder="panel.customer.com" />
          </label>
          <label>
            Allowed servers
            <input defaultValue="10" name="maxServers" />
          </label>
          <label>
            Allowed clients
            <input defaultValue="250" name="maxClients" />
          </label>
          <label>
            Updates until
            <input defaultValue="2027-05-31" name="updatesUntil" />
          </label>
          <label className="checkbox-label">
            <input defaultChecked name="whiteLabel" type="checkbox" />
            White-label allowed
          </label>
          <button className="button primary" type="submit">
            Generate License
          </button>
        </form>
      </section>
    </AppShell>
  );
}

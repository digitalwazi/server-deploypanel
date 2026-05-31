import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listCertificates } from "../_lib/ssl-store";
import { websites } from "../_lib/product-data";
import { issueSSLAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function SSLPage() {
  const certificates = await listCertificates();

  return (
    <AppShell
      activeHref="/ssl"
      title="SSL"
      subtitle="Issue, renew, upload, and monitor Let's Encrypt certificates."
      actions={
        <>
          <Link className="button" href="/domains">
            DNS Check
          </Link>
          <Link className="button primary" href="/ssl?action=issue">
            Issue SSL
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Certificates</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Domain</th>
                <th>Website</th>
                <th>Provider</th>
                <th>Expires</th>
                <th>Auto Renew</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((certificate) => (
                <tr key={`${certificate.domain}-${certificate.provider}`}>
                  <td>
                    <strong>{certificate.domain}</strong>
                  </td>
                  <td>{certificate.website}</td>
                  <td>{certificate.provider}</td>
                  <td>{certificate.expires}</td>
                  <td>{certificate.autoRenew}</td>
                  <td>
                    <span
                      className={
                        certificate.status.toLowerCase().includes("renew")
                          ? "status warning"
                          : "status"
                      }
                    >
                      {certificate.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Issue Let's Encrypt SSL</h2>
          <span className="status">Certbot command</span>
        </div>
        <form action={issueSSLAction} className="form-grid">
          <label>
            Domain
            <select name="domain">
              {websites.map((website) => (
                <option key={website.domain} value={website.domain}>
                  {website.domain}
                </option>
              ))}
            </select>
          </label>
          <label>
            Let's Encrypt email
            <input name="email" placeholder="admin@example.com" type="email" />
          </label>
          <label className="checkbox-label">
            <input name="wildcard" type="checkbox" />
            Wildcard
          </label>
          <label className="checkbox-label">
            <input defaultChecked name="forceHttps" type="checkbox" />
            Force HTTPS
          </label>
          <button className="button primary" type="submit">
            Issue SSL
          </button>
        </form>
      </section>
    </AppShell>
  );
}

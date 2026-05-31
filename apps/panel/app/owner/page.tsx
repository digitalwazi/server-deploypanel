import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { requireOwnerSession } from "../_lib/auth";
import { listOwnerLicenses } from "../_lib/license-store";

export default async function OwnerHomePage() {
  const session = await requireOwnerSession();
  const licenses = await listOwnerLicenses();
  const activeLicenses = licenses.filter((license) => license.status === "Active");

  return (
    <AppShell
      activeHref="/owner"
      title="Owner Console"
      subtitle={`Signed in as ${session.email}. Manage customers, license keys, releases, and installer access.`}
      actions={
        <>
          <Link className="button" href="/owner/downloads">
            Install Commands
          </Link>
          <Link className="button" href="/logout">
            Logout
          </Link>
          <Link className="button primary" href="/owner/licenses?action=new">
            Generate License
          </Link>
        </>
      }
    >
      <div className="metrics compact">
        <article className="metric">
          <span>Total Licenses</span>
          <strong>{licenses.length}</strong>
          <p>Demo owner records</p>
        </article>
        <article className="metric">
          <span>Active</span>
          <strong>{activeLicenses.length}</strong>
          <p>Allowed to check updates</p>
        </article>
        <article className="metric">
          <span>Release Channel</span>
          <strong>Stable</strong>
          <p>0.1.0 published</p>
        </article>
      </div>

      <div className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Owner Workflow</h2>
            <span className="status info">Private</span>
          </div>
          <div className="feature-grid">
            <div className="feature">
              <strong>Sell license</strong>
              <span>Customer pays on your website, then receives a license key.</span>
            </div>
            <div className="feature">
              <strong>Customer installs</strong>
              <span>Installer asks for domain, email, and license key.</span>
            </div>
            <div className="feature">
              <strong>Activation check</strong>
              <span>Customer panel contacts your license API before setup finishes.</span>
            </div>
            <div className="feature">
              <strong>Update control</strong>
              <span>Only active licenses can download signed releases.</span>
            </div>
          </div>
        </section>

        <aside className="panel">
          <div className="panel-head">
            <h2>Keep Private</h2>
            <span className="status warning">Do not ship</span>
          </div>
          <p className="copy">
            Your license API, signing secret, release storage credentials, and
            customer database stay on your infrastructure. Buyers only receive
            the self-hosted panel package and compiled agent.
          </p>
        </aside>
      </div>
    </AppShell>
  );
}

import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { websites } from "../_lib/product-data";

export default function WordPressPage() {
  return (
    <AppShell
      activeHref="/wordpress"
      title="WordPress"
      subtitle="Install WordPress using WP-CLI through the managed agent."
      actions={
        <>
          <Link className="button" href="/websites">
            Websites
          </Link>
          <Link className="button primary" href="/api/wordpress/install">
            Install API
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Install Flow</h2>
          <span className="status warning">Agent + WP-CLI required</span>
        </div>
        <div className="feature-grid">
          {websites.map((website) => (
            <div className="feature" key={website.domain}>
              <strong>{website.domain}</strong>
              <span>Create database, create website, then POST install details to `/api/wordpress/install`.</span>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

import Link from "next/link";
import { AppShell } from "../_components/AppShell";

export default function FileManagerPage() {
  return (
    <AppShell
      activeHref="/file-manager"
      title="File Manager"
      subtitle="Safe file operations under /var/www through the managed agent."
      actions={
        <>
          <Link className="button" href="/websites">
            Websites
          </Link>
          <Link className="button primary" href="/api/files?path=/var/www">
            List /var/www
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>File Operations</h2>
          <span className="status warning">Agent required</span>
        </div>
        <div className="feature-grid">
          <div className="feature">
            <strong>List files</strong>
            <span>GET /api/files?path=/var/www/example.com</span>
          </div>
          <div className="feature">
            <strong>Read file</strong>
            <span>GET /api/files?mode=read&amp;path=/var/www/example.com/index.php</span>
          </div>
          <div className="feature">
            <strong>Write file</strong>
            <span>POST /api/files with path and content.</span>
          </div>
          <div className="feature">
            <strong>Safety</strong>
            <span>All paths are restricted to /var/www and reject traversal.</span>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

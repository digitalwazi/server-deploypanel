import { AppShell } from "../_components/AppShell";
import { listPhpRuntimes } from "../_lib/php-store";

export default async function PhpPage() {
  const runtimes = await listPhpRuntimes();

  return (
    <AppShell activeHref="/php" title="PHP & Performance" subtitle="Manage PHP-FPM services, OPcache, and app runtime settings.">
      <section className="panel">
        <div className="panel-head">
          <h2>PHP Runtimes</h2>
          <span className="status info">Agent controlled</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Version</th>
                <th>Service</th>
                <th>Status</th>
                <th>OPcache</th>
              </tr>
            </thead>
            <tbody>
              {runtimes.map((runtime) => (
                <tr key={runtime.version}>
                  <td>{runtime.version}</td>
                  <td><code>{runtime.service}</code></td>
                  <td>{runtime.status}</td>
                  <td>{runtime.opcache}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

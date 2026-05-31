import { AppShell } from "../_components/AppShell";
import { listDockerApps } from "../_lib/docker-store";

export default async function DockerPage() {
  const apps = await listDockerApps();
  return (
    <AppShell activeHref="/docker" title="Docker Apps" subtitle="One-click Docker Compose app manager.">
      <section className="panel">
        <div className="panel-head"><h2>App Templates</h2><span className="status info">Compose</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Image</th><th>Ports</th><th>Status</th></tr></thead>
            <tbody>{apps.map((app) => <tr key={app.name}><td>{app.name}</td><td><code>{app.image}</code></td><td>{app.ports}</td><td><span className="status">{app.status}</span></td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

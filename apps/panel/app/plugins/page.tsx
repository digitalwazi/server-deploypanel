import { AppShell } from "../_components/AppShell";
import { listPluginRecords } from "../_lib/plugin-store";
import { updatePluginAction } from "./actions";

export default async function PluginsPage() {
  const plugins = await listPluginRecords();
  return (
    <AppShell activeHref="/plugins" title="Plugin Marketplace" subtitle="Extension marketplace for integrations and add-ons.">
      <section className="panel">
        <div className="panel-head"><h2>Plugins</h2><span className="status info">Marketplace ready</span></div>
        <div className="feature-grid">{plugins.map((plugin) => <div className="feature" key={plugin.slug}><strong>{plugin.name}</strong><span>{plugin.category} · {plugin.status} · {plugin.version}</span><form action={updatePluginAction} className="inline-actions"><input name="slug" type="hidden" value={plugin.slug} /><button className="button" name="status" type="submit" value={plugin.status === "installed" ? "disabled" : "installed"}>{plugin.status === "installed" ? "Disable" : "Install"}</button></form></div>)}</div>
      </section>
    </AppShell>
  );
}

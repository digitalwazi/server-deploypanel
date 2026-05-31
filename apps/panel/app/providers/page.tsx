import { AppShell } from "../_components/AppShell";
import { listProviderIntegrations } from "../_lib/provider-store";
import { runProviderActionForm } from "./actions";

export default function ProvidersPage() {
  const providers = listProviderIntegrations();
  return (
    <AppShell activeHref="/providers" title="VPS Providers" subtitle="Provider API integrations for server lifecycle automation.">
      <section className="panel">
        <div className="panel-head"><h2>Providers</h2><span className="status info">API ready</span></div>
        <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Configured</th><th>Token Env</th></tr></thead><tbody>{providers.map((provider) => <tr key={provider.id}><td>{provider.id}</td><td>{provider.name}</td><td><span className={provider.configured ? "status" : "status warning"}>{provider.configured ? "Yes" : "No"}</span></td><td><code>{provider.tokenEnv}</code></td></tr>)}</tbody></table></div>
      </section>
      <section className="panel">
        <div className="panel-head"><h2>Provider Action</h2><span className="status warning">Credentials required</span></div>
        <form action={runProviderActionForm} className="form-grid">
          <label>Provider<select name="provider">{providers.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}</select></label>
          <label>Action<select name="action"><option value="create">Create</option><option value="reboot">Reboot</option><option value="rebuild">Rebuild</option><option value="delete">Delete</option></select></label>
          <label>Region<input name="region" placeholder="blr1 / fsn1" /></label>
          <label>Size<input name="size" placeholder="s-1vcpu-1gb" /></label>
          <label>Image<input name="image" placeholder="ubuntu-24-04-x64" /></label>
          <button className="button primary" type="submit">Run Action</button>
        </form>
      </section>
    </AppShell>
  );
}

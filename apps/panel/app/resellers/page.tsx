import { AppShell } from "../_components/AppShell";
import { listResellers } from "../_lib/reseller-store";
import { createResellerAction } from "./actions";

export default async function ResellersPage() {
  const resellers = await listResellers();
  return (
    <AppShell activeHref="/resellers" title="Resellers" subtitle="Reseller packages and white-label account management.">
      <section className="panel">
        <div className="panel-head"><h2>Reseller Accounts</h2><span className="status info">{process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}</span></div>
        <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Package</th><th>Clients</th><th>Servers</th><th>Status</th></tr></thead><tbody>{resellers.map((item) => <tr key={item.email}><td>{item.name}</td><td>{item.email}</td><td>{item.packageName}</td><td>{item.clients}</td><td>{item.servers}</td><td><span className="status">{item.status}</span></td></tr>)}</tbody></table></div>
      </section>
      <section className="panel">
        <div className="panel-head"><h2>Create Reseller</h2><span className="status">CRUD</span></div>
        <form action={createResellerAction} className="form-grid">
          <label>Name<input name="name" placeholder="Agency Name" /></label>
          <label>Email<input name="email" placeholder="owner@example.com" type="email" /></label>
          <label>Package<select name="packageName" defaultValue="Reseller Starter"><option>Reseller Starter</option><option>Reseller Growth</option><option>Reseller Enterprise</option></select></label>
          <button className="button primary" type="submit">Create Reseller</button>
        </form>
      </section>
    </AppShell>
  );
}

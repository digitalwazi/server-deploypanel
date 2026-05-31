import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listHostingPlans } from "../_lib/billing-store";

export const dynamic = "force-dynamic";

export default async function PlansPage() {
  const plans = await listHostingPlans();

  return (
    <AppShell
      activeHref="/plans"
      title="Plans"
      subtitle="Hosting packages with websites, storage, database, and billing limits."
      actions={
        <>
          <Link className="button" href="/billing">
            Billing
          </Link>
          <Link className="button primary" href="/plans?action=new">
            Create Plan
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Hosting Plans</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Websites</th>
                <th>Storage</th>
                <th>Databases</th>
                <th>Active</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.name}>
                  <td>{plan.name}</td>
                  <td>{plan.price}</td>
                  <td>{plan.websites}</td>
                  <td>{plan.storage}</td>
                  <td>{plan.databases}</td>
                  <td>
                    <span className="status">{plan.active}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

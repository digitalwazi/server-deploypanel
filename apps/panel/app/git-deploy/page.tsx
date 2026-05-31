import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listDeployments } from "../_lib/deploy-store";
import { websites } from "../_lib/product-data";
import { runDeploymentAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function GitDeployPage() {
  const deployments = await listDeployments();

  return (
    <AppShell
      activeHref="/git-deploy"
      title="Git Deploy"
      subtitle="Deploy GitHub, GitLab, and Bitbucket repositories to hosted websites."
      actions={
        <>
          <Link className="button" href="/logs">
            Deployment Logs
          </Link>
          <Link className="button primary" href="/git-deploy?action=new">
            New Deploy
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Deployments</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Website</th>
                <th>Repository</th>
                <th>Branch</th>
                <th>Status</th>
                <th>Deployed</th>
              </tr>
            </thead>
            <tbody>
              {deployments.map((deployment) => (
                <tr key={`${deployment.domain}-${deployment.repository}`}>
                  <td>{deployment.domain}</td>
                  <td>
                    <code>{deployment.repository}</code>
                  </td>
                  <td>{deployment.branch}</td>
                  <td>
                    <span className="status">{deployment.status}</span>
                  </td>
                  <td>{deployment.deployedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Run Deployment</h2>
          <span className="status">Git command</span>
        </div>
        <form action={runDeploymentAction} className="form-grid">
          <label>
            Website
            <select name="domain">
              {websites.map((website) => (
                <option key={website.domain} value={website.domain}>
                  {website.domain}
                </option>
              ))}
            </select>
          </label>
          <label>
            Repository URL
            <input name="repository" placeholder="https://github.com/user/repo.git" />
          </label>
          <label>
            Branch
            <input defaultValue="main" name="branch" />
          </label>
          <label>
            Document root
            <input defaultValue="/var/www/example.com/public" name="documentRoot" />
          </label>
          <label>
            Build command
            <input name="buildCommand" placeholder="npm run build" />
          </label>
          <label>
            Start command
            <input name="startCommand" placeholder="npm run start" />
          </label>
          <button className="button primary" type="submit">
            Deploy
          </button>
        </form>
      </section>
    </AppShell>
  );
}

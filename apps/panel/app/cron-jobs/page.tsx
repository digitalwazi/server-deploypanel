import Link from "next/link";
import { AppShell } from "../_components/AppShell";
import { listCronJobs } from "../_lib/cron-store";
import { createCronJobAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function CronJobsPage() {
  const cronJobs = await listCronJobs();

  return (
    <AppShell
      activeHref="/cron-jobs"
      title="Cron Jobs"
      subtitle="Create controlled scheduled tasks on managed servers."
      actions={
        <>
          <Link className="button" href="/logs">
            Output Logs
          </Link>
          <Link className="button primary" href="/cron-jobs?action=new">
            Create Cron
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Scheduled Jobs</h2>
          <span className="status info">
            {process.env.DEPLOYPANEL_DATABASE_URL ? "PostgreSQL" : "Database required"}
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Schedule</th>
                <th>Command</th>
                <th>User</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {cronJobs.map((job) => (
                <tr key={job.name}>
                  <td>{job.name}</td>
                  <td>
                    <code>{job.schedule}</code>
                  </td>
                  <td>
                    <code>{job.command}</code>
                  </td>
                  <td>{job.user}</td>
                  <td>
                    <span className="status">{job.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Create Cron Job</h2>
          <span className="status">/etc/cron.d</span>
        </div>
        <form action={createCronJobAction} className="form-grid">
          <label>
            Name
            <input name="name" placeholder="wp-cron-site" />
          </label>
          <label>
            Schedule
            <input defaultValue="*/5 * * * *" name="schedule" />
          </label>
          <label>
            User
            <input defaultValue="www-data" name="user" />
          </label>
          <label>
            Command
            <input name="command" placeholder="php /var/www/site/wp-cron.php" />
          </label>
          <button className="button primary" type="submit">
            Create Cron
          </button>
        </form>
      </section>
    </AppShell>
  );
}

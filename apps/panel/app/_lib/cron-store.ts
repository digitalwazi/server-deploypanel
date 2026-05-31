import { dispatchAgentCommand } from "./agent-command";
import { hasDatabase, isDemoMode, query } from "./db";

export type CronJob = {
  name: string;
  schedule: string;
  command: string;
  user: string;
  status: string;
};

export type CronInput = {
  name: string;
  schedule: string;
  command: string;
  user: string;
};

type CronRow = {
  name: string;
  schedule: string;
  command: string;
  run_user: string;
  status: string;
};

export async function listCronJobs(): Promise<CronJob[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      { name: "wp-cron-demo", schedule: "*/5 * * * *", command: "php /var/www/demo/wp-cron.php", user: "www-data", status: "active" },
      { name: "backup-cleanup", schedule: "0 3 * * *", command: "find /var/backups/deploypanel -type f -mtime +30 -delete", user: "root", status: "active" }
      ]
      : [];
  }

  const rows = await query<CronRow>(
    `SELECT name, schedule, command, run_user, status
     FROM cron_jobs
     ORDER BY created_at DESC`
  );

  return rows.map((row) => ({
    name: row.name,
    schedule: row.schedule,
    command: row.command,
    user: row.run_user,
    status: row.status
  }));
}

export async function createCronJob(input: CronInput) {
  validateCronName(input.name);
  validateCronSchedule(input.schedule);
  validateCronCommand(input.command);

  if (!hasDatabase()) {
    const dispatch = await dispatchAgentCommand({
      operation: "cron.job.create",
      target: input.name,
      params: {
        name: input.name,
        schedule: input.schedule,
        command: input.command,
        user: input.user
      },
      dryRun: true
    });

    return { name: input.name, command: dispatch, source: "demo" };
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO cron_jobs (name, schedule, command, run_user, status)
     VALUES ($1, $2, $3, $4, 'active')
     RETURNING id`,
    [input.name, input.schedule, input.command, input.user || "root"]
  );

  const dispatch = await dispatchAgentCommand({
    operation: "cron.job.create",
    target: input.name,
    params: {
      name: input.name,
      schedule: input.schedule,
      command: input.command,
      user: input.user || "root"
    },
    dryRun: false
  });

  return { id: rows[0]?.id, command: dispatch, source: "postgresql" };
}

function validateCronName(name: string) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(name)) {
    throw new Error("Cron name can only contain letters, numbers, underscores, and dashes.");
  }
}

function validateCronSchedule(schedule: string) {
  if (schedule.trim().split(/\s+/).length !== 5) {
    throw new Error("Cron schedule must contain five fields.");
  }
}

function validateCronCommand(command: string) {
  if (!command || /[`$<>]/.test(command)) {
    throw new Error("Cron command is empty or contains disallowed characters.");
  }
}

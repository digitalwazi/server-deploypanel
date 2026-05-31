const allowedOperations = new Set([
  "nginx.site.create",
  "nginx.site.disable",
  "ssl.issue",
  "database.mysql.create",
  "backup.website.run",
  "backup.website.restore",
  "deploy.git.run",
  "service.restart",
  "docker.compose.up",
  "docker.compose.down",
  "monitoring.check",
  "malware.scan",
  "cron.job.create",
  "file.list",
  "file.read",
  "file.write",
  "wordpress.install",
  "php.fpm.restart",
  "service.restart",
  "security.firewall.allow"
]);

export type AgentCommand = {
  operation: string;
  target: string;
  params: Record<string, string>;
  dryRun?: boolean;
};

export async function dispatchAgentCommand(command: AgentCommand) {
  if (!allowedOperations.has(command.operation)) {
    throw new Error("Operation is not allowed.");
  }

  const agentUrl = process.env.DEPLOYPANEL_AGENT_URL;
  const sharedSecret = process.env.DEPLOYPANEL_AGENT_SHARED_SECRET;

  if (!agentUrl || !sharedSecret) {
    await recordAuditLog({
      action: "agent.command.demo",
      targetType: command.operation,
      metadata: command
    });

    return {
      status: "demo",
      operation: command.operation,
      target: command.target,
      message:
        "Agent URL/shared secret are not configured. Command contract accepted locally."
    };
  }

  const response = await fetch(`${agentUrl}/v1/commands`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${sharedSecret}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      ...command,
      dryRun: command.dryRun ?? false
    }),
    cache: "no-store"
  });

  const payload = await response.json();
  await recordAuditLog({
    action: "agent.command.dispatch",
    targetType: command.operation,
    metadata: {
      target: command.target,
      status: response.status
    }
  });

  return {
    ...payload,
    statusCode: response.status
  };
}
import { recordAuditLog } from "./audit-log";

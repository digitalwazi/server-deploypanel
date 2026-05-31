import { dispatchAgentCommand } from "./agent-command";

export async function runMonitoringCheck(target: string) {
  return dispatchAgentCommand({
    operation: "monitoring.check",
    target,
    params: { target },
    dryRun: !process.env.DEPLOYPANEL_AGENT_URL
  });
}

export async function runMalwareScan(path: string) {
  if (!path.startsWith("/var/www/") || path.includes("..")) {
    throw new Error("Scan path must stay inside /var/www.");
  }
  return dispatchAgentCommand({
    operation: "malware.scan",
    target: path,
    params: { path },
    dryRun: !process.env.DEPLOYPANEL_AGENT_URL
  });
}

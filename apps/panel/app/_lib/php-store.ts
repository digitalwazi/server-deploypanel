import { dispatchAgentCommand } from "./agent-command";

export type PhpRuntime = {
  version: string;
  service: string;
  status: string;
  opcache: string;
};

export async function listPhpRuntimes(): Promise<PhpRuntime[]> {
  return [
    { version: "8.3", service: "php8.3-fpm", status: "unknown until agent check", opcache: "enabled" },
    { version: "8.2", service: "php8.2-fpm", status: "unknown until agent check", opcache: "enabled" },
    { version: "8.1", service: "php8.1-fpm", status: "unknown until agent check", opcache: "enabled" }
  ];
}

export async function restartPhpFpm(version: string) {
  if (!/^\d\.\d$/.test(version)) {
    throw new Error("Invalid PHP version.");
  }

  return dispatchAgentCommand({
    operation: "php.fpm.restart",
    target: `php${version}-fpm`,
    params: { version, service: `php${version}-fpm` },
    dryRun: !process.env.DEPLOYPANEL_AGENT_URL
  });
}

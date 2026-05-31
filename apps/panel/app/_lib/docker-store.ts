import { dispatchAgentCommand } from "./agent-command";

export type DockerApp = {
  name: string;
  image: string;
  status: string;
  ports: string;
};

export async function listDockerApps(): Promise<DockerApp[]> {
  return [
    { name: "uptime-kuma", image: "louislam/uptime-kuma", status: "template", ports: "3001:3001" },
    { name: "n8n", image: "n8nio/n8n", status: "template", ports: "5678:5678" },
    { name: "gitea", image: "gitea/gitea", status: "template", ports: "3000:3000" }
  ];
}

export async function runDockerCompose(input: { name: string; composePath: string; action: "up" | "down" }) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(input.name)) {
    throw new Error("Invalid Docker app name.");
  }
  if (!input.composePath.startsWith("/opt/deploypanel/apps/") || input.composePath.includes("..")) {
    throw new Error("Compose path must stay inside /opt/deploypanel/apps.");
  }

  return dispatchAgentCommand({
    operation: input.action === "up" ? "docker.compose.up" : "docker.compose.down",
    target: input.name,
    params: { name: input.name, composePath: input.composePath },
    dryRun: !process.env.DEPLOYPANEL_AGENT_URL
  });
}

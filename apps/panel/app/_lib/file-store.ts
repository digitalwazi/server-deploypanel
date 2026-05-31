import { dispatchAgentCommand } from "./agent-command";

export async function listFiles(path: string) {
  validatePath(path);
  return dispatchAgentCommand({
    operation: "file.list",
    target: path,
    params: { path },
    dryRun: false
  });
}

export async function readFile(path: string) {
  validatePath(path);
  return dispatchAgentCommand({
    operation: "file.read",
    target: path,
    params: { path },
    dryRun: false
  });
}

export async function writeFile(path: string, content: string) {
  validatePath(path);
  if (content.length > 1024 * 512) {
    throw new Error("File content is too large for inline editing.");
  }

  return dispatchAgentCommand({
    operation: "file.write",
    target: path,
    params: { path, content },
    dryRun: false
  });
}

function validatePath(path: string) {
  if ((path !== "/var/www" && !path.startsWith("/var/www/")) || path.includes("..")) {
    throw new Error("File path must stay inside /var/www.");
  }
}

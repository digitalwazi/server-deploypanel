import { dispatchAgentCommand } from "./agent-command";
import { hasDatabase, isDemoMode, query } from "./db";

export type Deployment = {
  domain: string;
  repository: string;
  branch: string;
  status: string;
  deployedAt: string;
};

export type DeploymentInput = {
  websiteId?: string;
  domain: string;
  repository: string;
  branch: string;
  documentRoot: string;
  buildCommand?: string;
  startCommand?: string;
};

type DeploymentRow = {
  domain: string;
  repository: string;
  branch: string;
  status: string;
  deployed_at: string | null;
};

export async function listDeployments(clientId?: string): Promise<Deployment[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      {
        domain: "agency-crm.in",
        repository: "https://github.com/example/agency-crm.git",
        branch: "main",
        status: "success",
        deployedAt: "Today 04:10"
      },
      {
        domain: "next-portfolio.dev",
        repository: "https://github.com/example/portfolio.git",
        branch: "production",
        status: "success",
        deployedAt: "Yesterday 21:44"
      }
      ]
      : [];
  }

  const where = clientId ? "WHERE w.client_id = $1" : "";
  const rows = await query<DeploymentRow>(
    `SELECT
      w.primary_domain AS domain,
      d.repository,
      d.branch,
      d.status,
      to_char(d.deployed_at, 'YYYY-MM-DD HH24:MI') AS deployed_at
    FROM deployments d
    JOIN websites w ON w.id = d.website_id
    ${where}
    ORDER BY d.created_at DESC`
    ,
    clientId ? [clientId] : []
  );

  return rows.map((row) => ({
    domain: row.domain,
    repository: row.repository,
    branch: row.branch,
    status: row.status,
    deployedAt: row.deployed_at ?? "Pending"
  }));
}

export async function runDeployment(input: DeploymentInput) {
  validateDomain(input.domain);
  validateGitUrl(input.repository);
  validateDocumentRoot(input.documentRoot);
  validateShellCommand(input.buildCommand ?? "");
  validateShellCommand(input.startCommand ?? "");

  if (!hasDatabase()) {
    const command = await dispatchAgentCommand({
      operation: "deploy.git.run",
      target: input.domain,
      params: {
        domain: input.domain,
        repository: input.repository,
        branch: input.branch,
        documentRoot: input.documentRoot,
        buildCommand: input.buildCommand ?? "",
        startCommand: input.startCommand ?? ""
      },
      dryRun: true
    });

    return {
      domain: input.domain,
      command,
      source: "demo"
    };
  }

  const websiteRows = await query<{ id: string }>(
    `SELECT id FROM websites WHERE primary_domain = $1 OR id::text = $2 LIMIT 1`,
    [input.domain, input.websiteId ?? ""]
  );
  const websiteId = websiteRows[0]?.id;
  if (!websiteId) {
    throw new Error("Website not found for deployment.");
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO deployments (
      website_id,
      provider,
      repository,
      branch,
      build_command,
      start_command,
      status
    ) VALUES ($1, 'git', $2, $3, $4, $5, 'running')
    RETURNING id`,
    [
      websiteId,
      input.repository,
      input.branch,
      input.buildCommand ?? null,
      input.startCommand ?? null
    ]
  );

  const command = await dispatchAgentCommand({
    operation: "deploy.git.run",
    target: input.domain,
    params: {
      domain: input.domain,
      repository: input.repository,
      branch: input.branch,
      documentRoot: input.documentRoot,
      buildCommand: input.buildCommand ?? "",
      startCommand: input.startCommand ?? ""
    },
    dryRun: false
  });

  await query(
    `UPDATE deployments
     SET status = $1, deployed_at = CASE WHEN $1 = 'success' THEN now() ELSE deployed_at END
     WHERE id = $2`,
    [command.status === "completed" ? "success" : "pending", rows[0]?.id]
  );

  return {
    id: rows[0]?.id,
    domain: input.domain,
    command,
    source: "postgresql"
  };
}

function validateDomain(domain: string) {
  if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)) {
    throw new Error("Invalid domain name.");
  }
}

function validateGitUrl(url: string) {
  if (!/^https:\/\/(github\.com|gitlab\.com|bitbucket\.org)\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(\.git)?$/.test(url)) {
    throw new Error("Repository must be an HTTPS GitHub, GitLab, or Bitbucket URL.");
  }
}

function validateDocumentRoot(documentRoot: string) {
  if (!documentRoot.startsWith("/var/www/") || documentRoot.includes("..")) {
    throw new Error("Document root must stay inside /var/www.");
  }
}

function validateShellCommand(command: string) {
  if (!command) {
    return;
  }

  if (/[;&|`$<>]/.test(command)) {
    throw new Error("Build/start commands cannot contain shell control operators.");
  }
}

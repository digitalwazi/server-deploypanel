import { dispatchAgentCommand } from "./agent-command";

export type WordPressInstallInput = {
  domain: string;
  documentRoot: string;
  siteTitle: string;
  adminUser: string;
  adminEmail: string;
  databaseName: string;
  databaseUser: string;
  databasePassword: string;
};

export async function installWordPress(input: WordPressInstallInput) {
  validateDomain(input.domain);
  validateDocumentRoot(input.documentRoot);

  if (!input.adminEmail.includes("@")) {
    throw new Error("Valid admin email is required.");
  }

  return dispatchAgentCommand({
    operation: "wordpress.install",
    target: input.domain,
    params: {
      domain: input.domain,
      documentRoot: input.documentRoot,
      siteTitle: input.siteTitle,
      adminUser: input.adminUser,
      adminEmail: input.adminEmail,
      databaseName: input.databaseName,
      databaseUser: input.databaseUser,
      databasePassword: input.databasePassword
    },
    dryRun: !process.env.DEPLOYPANEL_AGENT_URL
  });
}

function validateDomain(domain: string) {
  if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)) {
    throw new Error("Invalid domain name.");
  }
}

function validateDocumentRoot(documentRoot: string) {
  if (!documentRoot.startsWith("/var/www/") || documentRoot.includes("..")) {
    throw new Error("Document root must stay inside /var/www.");
  }
}

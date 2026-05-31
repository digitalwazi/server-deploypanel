import { dispatchAgentCommand } from "./agent-command";
import { hasDatabase, isDemoMode, query } from "./db";
import { websites as demoWebsites } from "./product-data";

export type Certificate = {
  domain: string;
  website: string;
  provider: string;
  expires: string;
  autoRenew: string;
  status: string;
};

export type SSLInput = {
  websiteId?: string;
  domain: string;
  email: string;
  wildcard: boolean;
  forceHttps: boolean;
};

type CertificateRow = {
  common_name: string;
  website_domain: string;
  provider: string;
  expires_at: string | null;
  auto_renew: boolean;
  status: string;
};

export async function listCertificates(): Promise<Certificate[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? demoWebsites.map((website, index) => ({
        domain: website.domain,
        website: website.domain,
        provider: "lets_encrypt",
        expires: index === 2 ? "Renew soon" : "2026-09-30",
        autoRenew: "Enabled",
        status: website.ssl
      }))
      : [];
  }

  const rows = await query<CertificateRow>(
    `SELECT
      ssl.common_name,
      w.primary_domain AS website_domain,
      ssl.provider,
      to_char(ssl.expires_at, 'YYYY-MM-DD') AS expires_at,
      ssl.auto_renew,
      ssl.status
    FROM ssl_certificates ssl
    JOIN websites w ON w.id = ssl.website_id
    ORDER BY ssl.created_at DESC`
  );

  return rows.map((row) => ({
    domain: row.common_name,
    website: row.website_domain,
    provider: row.provider,
    expires: row.expires_at ?? "Unknown",
    autoRenew: row.auto_renew ? "Enabled" : "Disabled",
    status: row.status
  }));
}

export async function issueCertificate(input: SSLInput) {
  validateDomain(input.domain);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    throw new Error("A valid email is required for Let's Encrypt.");
  }

  if (!hasDatabase()) {
    const command = await dispatchAgentCommand({
      operation: "ssl.issue",
      target: input.domain,
      params: {
        domain: input.domain,
        email: input.email,
        wildcard: String(input.wildcard),
        forceHttps: String(input.forceHttps)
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
    throw new Error("Website not found for SSL domain.");
  }

  await query(
    `INSERT INTO ssl_certificates (
      website_id,
      provider,
      common_name,
      auto_renew,
      status
    ) VALUES ($1, 'lets_encrypt', $2, true, 'pending')`,
    [websiteId, input.domain]
  );

  const command = await dispatchAgentCommand({
    operation: "ssl.issue",
    target: input.domain,
    params: {
      domain: input.domain,
      email: input.email,
      wildcard: String(input.wildcard),
      forceHttps: String(input.forceHttps)
    },
    dryRun: false
  });

  await query(
    `UPDATE ssl_certificates
     SET status = $1
     WHERE website_id = $2 AND common_name = $3`,
    [command.status === "completed" ? "valid" : "pending", websiteId, input.domain]
  );

  return {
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

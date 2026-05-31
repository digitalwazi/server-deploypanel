import { hasDatabase, isDemoMode, query } from "./db";

export type DnsRecord = {
  domain: string;
  type: string;
  name: string;
  value: string;
  ttl: number;
  status: string;
};

export type DnsRecordInput = {
  domain: string;
  type: string;
  name: string;
  value: string;
  ttl: number;
};

type DnsRow = {
  domain: string;
  type: string;
  name: string;
  value: string;
  ttl: number;
  status: string;
};

export async function listDnsRecords(): Promise<DnsRecord[]> {
  if (!hasDatabase()) {
    return isDemoMode()
      ? [
      { domain: "demo-store.com", type: "A", name: "@", value: "139.59.42.18", ttl: 300, status: "active" },
      { domain: "demo-store.com", type: "CNAME", name: "www", value: "demo-store.com", ttl: 300, status: "active" },
      { domain: "agency-crm.in", type: "TXT", name: "@", value: "v=spf1 include:_spf.google.com ~all", ttl: 3600, status: "active" }
      ]
      : [];
  }

  return query<DnsRow>(
    `SELECT domain, type, name, value, ttl, status
     FROM dns_records
     ORDER BY domain ASC, type ASC, name ASC`
  );
}

export async function createDnsRecord(input: DnsRecordInput) {
  validateDomain(input.domain);
  validateRecordType(input.type);

  if (!input.name || !input.value) {
    throw new Error("DNS record name and value are required.");
  }

  if (!hasDatabase()) {
    return { ...input, status: "demo-created", source: "demo" };
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO dns_records (domain, type, name, value, ttl, status)
     VALUES ($1, $2, $3, $4, $5, 'active')
     RETURNING id`,
    [input.domain, input.type, input.name, input.value, input.ttl]
  );

  return { id: rows[0]?.id, source: "postgresql" };
}

function validateDomain(domain: string) {
  if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)) {
    throw new Error("Invalid domain name.");
  }
}

function validateRecordType(type: string) {
  if (!["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV", "CAA"].includes(type)) {
    throw new Error("Unsupported DNS record type.");
  }
}

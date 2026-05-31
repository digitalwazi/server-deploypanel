export type CloudflareDnsInput = {
  zoneId: string;
  type: string;
  name: string;
  content: string;
  ttl: number;
  proxied: boolean;
};

export async function listCloudflareZones() {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) {
    return {
      status: "not_configured",
      zones: []
    };
  }

  const response = await fetch("https://api.cloudflare.com/client/v4/zones", {
    headers: {
      authorization: `Bearer ${token}`
    },
    cache: "no-store"
  });

  return {
    status: response.ok ? "ok" : "provider_error",
    response: await response.json()
  };
}

export async function createCloudflareDnsRecord(input: CloudflareDnsInput) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) {
    return {
      status: "not_configured",
      provider: "cloudflare"
    };
  }

  validateZoneId(input.zoneId);
  validateType(input.type);

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${input.zoneId}/dns_records`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        type: input.type,
        name: input.name,
        content: input.content,
        ttl: input.ttl,
        proxied: input.proxied
      })
    }
  );

  return {
    status: response.ok ? "created" : "provider_error",
    provider: "cloudflare",
    response: await response.json()
  };
}

function validateZoneId(zoneId: string) {
  if (!/^[a-f0-9]{32}$/i.test(zoneId)) {
    throw new Error("Invalid Cloudflare zone ID.");
  }
}

function validateType(type: string) {
  if (!["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV", "CAA"].includes(type)) {
    throw new Error("Unsupported DNS record type.");
  }
}

export type ProviderActionInput = {
  provider: string;
  action: string;
  serverId?: string;
  region?: string;
  image?: string;
  size?: string;
};

const providers = {
  digitalocean: {
    name: "DigitalOcean",
    tokenEnv: "DIGITALOCEAN_TOKEN",
    endpoint: "https://api.digitalocean.com/v2/droplets"
  },
  hetzner: {
    name: "Hetzner",
    tokenEnv: "HETZNER_TOKEN",
    endpoint: "https://api.hetzner.cloud/v1/servers"
  },
  vultr: {
    name: "Vultr",
    tokenEnv: "VULTR_API_KEY",
    endpoint: "https://api.vultr.com/v2/instances"
  },
  linode: {
    name: "Linode",
    tokenEnv: "LINODE_TOKEN",
    endpoint: "https://api.linode.com/v4/linode/instances"
  },
  lightsail: {
    name: "AWS Lightsail",
    tokenEnv: "AWS_ACCESS_KEY_ID",
    endpoint: "aws-lightsail-sdk-required"
  }
} as const;

export function listProviderIntegrations() {
  return Object.entries(providers).map(([id, provider]) => ({
    id,
    name: provider.name,
    configured: Boolean(process.env[provider.tokenEnv]),
    tokenEnv: provider.tokenEnv
  }));
}

export async function runProviderAction(input: ProviderActionInput) {
  const provider = providers[input.provider as keyof typeof providers];
  if (!provider) {
    throw new Error("Unsupported provider.");
  }

  if (!["create", "reboot", "rebuild", "delete"].includes(input.action)) {
    throw new Error("Unsupported provider action.");
  }

  const token = process.env[provider.tokenEnv];
  if (!token) {
    return {
      status: "not_configured",
      provider: input.provider,
      action: input.action,
      tokenEnv: provider.tokenEnv
    };
  }

  if (input.provider === "lightsail") {
    return {
      status: "sdk_required",
      provider: input.provider,
      action: input.action
    };
  }

  return {
    status: "ready",
    provider: input.provider,
    action: input.action,
    endpoint: provider.endpoint,
    message: "Provider token is configured. Wire final request body per provider plan/region selections."
  };
}

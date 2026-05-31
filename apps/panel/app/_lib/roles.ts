export const roles = {
  owner: [
    "owner.licenses.manage",
    "owner.releases.manage",
    "servers.manage",
    "websites.manage",
    "billing.manage"
  ],
  admin: ["servers.manage", "websites.manage", "clients.manage", "billing.manage"],
  client: ["websites.view", "databases.view", "backups.run", "deployments.run"],
  readonly: ["websites.view", "databases.view", "logs.view"]
} as const;

export type RoleName = keyof typeof roles;

export function can(role: RoleName, permission: string) {
  return (roles[role] as readonly string[]).includes(permission);
}

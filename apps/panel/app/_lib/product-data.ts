export type NavItem = {
  label: string;
  href: string;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export type Server = {
  id: string;
  name: string;
  ip: string;
  provider: string;
  region: string;
  status: "Online" | "Attention" | "Offline";
  sites: number;
  cpu: string;
  ram: string;
  disk: string;
  agentVersion: string;
};

export type Website = {
  domain: string;
  client: string;
  server: string;
  app: string;
  ssl: string;
  backup: string;
  status: string;
};

export type License = {
  key: string;
  customer: string;
  plan: string;
  domain: string;
  status: "Active" | "Suspended" | "Expired";
  servers: string;
  expires: string;
};

export const navGroups: NavGroup[] = [
  {
    title: "Hosting",
    items: [
      { label: "Dashboard", href: "/" },
      { label: "Servers", href: "/servers" },
      { label: "Websites", href: "/websites" },
      { label: "File Manager", href: "/file-manager" },
      { label: "Domains", href: "/domains" },
      { label: "SSL", href: "/ssl" },
      { label: "PHP", href: "/php" },
      { label: "Databases", href: "/databases" }
    ]
  },
  {
    title: "Operations",
    items: [
      { label: "Git Deploy", href: "/git-deploy" },
      { label: "WordPress", href: "/wordpress" },
      { label: "Backups", href: "/backups" },
      { label: "Security", href: "/security" },
      { label: "Monitoring", href: "/monitoring" },
      { label: "Malware", href: "/malware" },
      { label: "Logs", href: "/logs" },
      { label: "Cron Jobs", href: "/cron-jobs" }
      ,{ label: "Docker", href: "/docker" }
    ]
  },
  {
    title: "Business",
    items: [
      { label: "Clients", href: "/clients" },
      { label: "Plans", href: "/plans" },
      { label: "Billing", href: "/billing" },
      { label: "License", href: "/license" },
      { label: "Settings", href: "/settings" }
      ,{ label: "Providers", href: "/providers" },
      { label: "Resellers", href: "/resellers" },
      { label: "Plugins", href: "/plugins" }
    ]
  },
  {
    title: "Owner",
    items: [
      { label: "Owner Home", href: "/owner" },
      { label: "Licenses", href: "/owner/licenses" },
      { label: "Customers", href: "/owner/customers" },
      { label: "Releases", href: "/owner/releases" },
      { label: "Downloads", href: "/owner/downloads" }
    ]
  }
];

export const metrics = [
  { label: "Managed Servers", value: "8", width: 72 },
  { label: "Active Websites", value: "126", width: 64 },
  { label: "SSL Healthy", value: "119", width: 94 },
  { label: "Backup Success", value: "98%", width: 98 }
];

export const servers: Server[] = [
  {
    id: "srv_mumbai_01",
    name: "Mumbai Web Node",
    ip: "139.59.42.18",
    provider: "DigitalOcean",
    region: "blr1",
    status: "Online",
    sites: 42,
    cpu: "36%",
    ram: "61%",
    disk: "74%",
    agentVersion: "0.1.0"
  },
  {
    id: "srv_apps_01",
    name: "Client Apps Node",
    ip: "65.21.88.10",
    provider: "Hetzner",
    region: "fsn1",
    status: "Online",
    sites: 28,
    cpu: "18%",
    ram: "44%",
    disk: "52%",
    agentVersion: "0.1.0"
  },
  {
    id: "srv_wp_01",
    name: "WordPress Agency Node",
    ip: "172.105.51.24",
    provider: "Linode",
    region: "ap-west",
    status: "Attention",
    sites: 56,
    cpu: "69%",
    ram: "77%",
    disk: "89%",
    agentVersion: "0.1.0"
  }
];

export const websites: Website[] = [
  {
    domain: "demo-store.com",
    client: "Retail Client",
    server: "Mumbai Web Node",
    app: "WordPress",
    ssl: "Valid",
    backup: "Today 02:00",
    status: "Active"
  },
  {
    domain: "agency-crm.in",
    client: "Agency Client",
    server: "Client Apps Node",
    app: "Laravel",
    ssl: "Valid",
    backup: "Today 03:30",
    status: "Active"
  },
  {
    domain: "next-portfolio.dev",
    client: "Developer Client",
    server: "Client Apps Node",
    app: "Next.js",
    ssl: "Renew soon",
    backup: "Yesterday 22:10",
    status: "Active"
  }
];

export const licenses: License[] = [
  {
    key: "DP-AGCY-9K2L",
    customer: "ABC Hosting",
    plan: "Agency",
    domain: "panel.abchosting.com",
    status: "Active",
    servers: "8 / 10",
    expires: "2027-05-31"
  },
  {
    key: "DP-PRO-7F3Q",
    customer: "Ravi Web Studio",
    plan: "Pro",
    domain: "panel.raviweb.in",
    status: "Active",
    servers: "2 / 3",
    expires: "2027-01-15"
  },
  {
    key: "DP-DEV-2H8M",
    customer: "North Cloud Labs",
    plan: "Developer",
    domain: "panel.northcloud.dev",
    status: "Suspended",
    servers: "12 / 25",
    expires: "2026-12-01"
  }
];

export const alerts = [
  {
    title: "Disk usage is high",
    detail: "WordPress Agency Node is at 89% disk usage.",
    tone: "warning"
  },
  {
    title: "SSL expires soon",
    detail: "3 client certificates expire within 7 days.",
    tone: "info"
  },
  {
    title: "Backup completed",
    detail: "124 website backups finished in the last schedule.",
    tone: "success"
  }
];

export const modulePages: Record<
  string,
  {
    title: string;
    subtitle: string;
    primaryAction: string;
    secondaryAction: string;
    cards: Array<{ label: string; value: string; detail: string }>;
    checklist: string[];
  }
> = {
  servers: {
    title: "Servers",
    subtitle: "Enroll VPS and dedicated servers, monitor agent health, and control service operations.",
    primaryAction: "Connect Server",
    secondaryAction: "View Agents",
    cards: [
      { label: "Online", value: "7", detail: "Servers reporting normally" },
      { label: "Attention", value: "1", detail: "Disk threshold warning" },
      { label: "Agent Version", value: "0.1.0", detail: "Latest stable agent" }
    ],
    checklist: ["Agent enrollment", "Server fingerprint", "Resource monitoring", "Service restart controls"]
  },
  websites: {
    title: "Websites",
    subtitle: "Create sites, assign domains, choose app type, and manage document roots.",
    primaryAction: "Add Website",
    secondaryAction: "Import Site",
    cards: [
      { label: "Active Sites", value: "126", detail: "Across all servers" },
      { label: "WordPress", value: "74", detail: "Managed installs" },
      { label: "Apps", value: "19", detail: "Node, Laravel, static" }
    ],
    checklist: ["Create website", "Suspend website", "Change PHP version", "Custom Nginx template"]
  },
  domains: {
    title: "Domains",
    subtitle: "Manage DNS records, domain aliases, redirects, and Cloudflare checks.",
    primaryAction: "Add Domain",
    secondaryAction: "DNS Check",
    cards: [
      { label: "Domains", value: "184", detail: "Linked to hosted sites" },
      { label: "Pointing OK", value: "171", detail: "A record matches server IP" },
      { label: "Cloudflare", value: "42", detail: "Managed zones" }
    ],
    checklist: ["A, CNAME, MX, TXT records", "DNS templates", "Zone import/export", "Cloudflare integration"]
  },
  ssl: {
    title: "SSL",
    subtitle: "Issue, renew, upload, and monitor certificates.",
    primaryAction: "Issue SSL",
    secondaryAction: "Renew All",
    cards: [
      { label: "Healthy", value: "119", detail: "Certificates valid" },
      { label: "Expiring", value: "3", detail: "Within 7 days" },
      { label: "Auto Renew", value: "98%", detail: "Sites with automation" }
    ],
    checklist: ["Let's Encrypt", "Wildcard SSL", "Custom SSL upload", "Force HTTPS"]
  },
  databases: {
    title: "Databases",
    subtitle: "Create databases and users, import/export SQL, and open Adminer.",
    primaryAction: "Create Database",
    secondaryAction: "Open Adminer",
    cards: [
      { label: "Databases", value: "96", detail: "MySQL/MariaDB" },
      { label: "Backed Up", value: "94", detail: "Covered by jobs" },
      { label: "Remote Access", value: "8", detail: "Allowed by rule" }
    ],
    checklist: ["Create DB/user", "Import SQL", "Export SQL", "Restore database backup"]
  },
  "git-deploy": {
    title: "Git Deploy",
    subtitle: "Deploy GitHub, GitLab, Bitbucket, and manual Git URL projects.",
    primaryAction: "New Deploy",
    secondaryAction: "Connect GitHub",
    cards: [
      { label: "Deployments", value: "38", detail: "Last 24 hours" },
      { label: "Success Rate", value: "96%", detail: "Automatic rollback ready" },
      { label: "Webhooks", value: "21", detail: "Push-to-deploy repos" }
    ],
    checklist: ["Repository connect", "Build command", "Environment variables", "Rollback"]
  },
  backups: {
    title: "Backups",
    subtitle: "Run local and remote backups with restore points before risky changes.",
    primaryAction: "Run Backup",
    secondaryAction: "Storage Settings",
    cards: [
      { label: "Jobs", value: "126", detail: "Daily schedules" },
      { label: "Success", value: "98%", detail: "Last run" },
      { label: "Remote", value: "34", detail: "S3/R2/Drive targets" }
    ],
    checklist: ["Manual backup", "Scheduled backup", "Remote storage", "Restore files/database"]
  },
  security: {
    title: "Security",
    subtitle: "Harden SSH, firewall, login, malware scanning, and audit trails.",
    primaryAction: "Run Audit",
    secondaryAction: "Firewall Rules",
    cards: [
      { label: "Blocked IPs", value: "312", detail: "Fail2Ban and firewall" },
      { label: "2FA Users", value: "11", detail: "Admin accounts protected" },
      { label: "Open Alerts", value: "2", detail: "Needs review" }
    ],
    checklist: ["2FA", "SSH hardening", "Fail2Ban", "Malware scan"]
  },
  logs: {
    title: "Logs",
    subtitle: "Inspect website, deployment, security, cron, PHP, and Nginx logs.",
    primaryAction: "Stream Logs",
    secondaryAction: "Download Logs",
    cards: [
      { label: "Log Sources", value: "9", detail: "Nginx, PHP, DB, deploy" },
      { label: "Errors", value: "14", detail: "Last 24 hours" },
      { label: "Retention", value: "30d", detail: "Configurable" }
    ],
    checklist: ["Access logs", "Error logs", "Deploy logs", "Security logs"]
  },
  "cron-jobs": {
    title: "Cron Jobs",
    subtitle: "Create, run, pause, and inspect scheduled jobs.",
    primaryAction: "Create Cron",
    secondaryAction: "Run Now",
    cards: [
      { label: "Active", value: "48", detail: "Cron jobs enabled" },
      { label: "Failed", value: "1", detail: "Needs review" },
      { label: "Presets", value: "6", detail: "Minute to monthly" }
    ],
    checklist: ["Common presets", "Run now", "Output logs", "Failure alerts"]
  },
  clients: {
    title: "Clients",
    subtitle: "Manage buyer clients, accounts, access, and site ownership.",
    primaryAction: "Add Client",
    secondaryAction: "Invite User",
    cards: [
      { label: "Clients", value: "58", detail: "Active accounts" },
      { label: "Team Users", value: "14", detail: "Role-based access" },
      { label: "Suspended", value: "2", detail: "Billing or abuse" }
    ],
    checklist: ["Client login", "Role permissions", "Website ownership", "Suspension"]
  },
  plans: {
    title: "Plans",
    subtitle: "Create hosting packages with websites, storage, bandwidth, and database limits.",
    primaryAction: "Create Plan",
    secondaryAction: "Package Limits",
    cards: [
      { label: "Plans", value: "4", detail: "Starter to Agency" },
      { label: "Most Used", value: "Business", detail: "10 sites, 50 GB" },
      { label: "White-label", value: "On", detail: "Allowed by license" }
    ],
    checklist: ["Website limit", "Storage limit", "Bandwidth limit", "Database limit"]
  },
  billing: {
    title: "Billing",
    subtitle: "Sell hosting plans, automate invoices, and suspend expired accounts.",
    primaryAction: "Create Invoice",
    secondaryAction: "Payment Settings",
    cards: [
      { label: "MRR", value: "₹86k", detail: "Demo local currency" },
      { label: "Due", value: "12", detail: "Invoices waiting" },
      { label: "Gateways", value: "3", detail: "Stripe, Razorpay, PayPal" }
    ],
    checklist: ["Invoices", "Renewal reminders", "Auto suspension", "Coupons and tax"]
  },
  license: {
    title: "License",
    subtitle: "Show this customer's license status, limits, and update access.",
    primaryAction: "Check License",
    secondaryAction: "Update Panel",
    cards: [
      { label: "Plan", value: "Agency", detail: "White-label enabled" },
      { label: "Servers", value: "8 / 10", detail: "Current usage" },
      { label: "Updates", value: "Valid", detail: "Until 2027-05-31" }
    ],
    checklist: ["License check", "Grace cache", "Update manifest", "Domain binding"]
  },
  settings: {
    title: "Settings",
    subtitle: "Configure branding, mail, notifications, integrations, and panel security.",
    primaryAction: "Save Settings",
    secondaryAction: "Test Email",
    cards: [
      { label: "Branding", value: "Custom", detail: "Agency license" },
      { label: "Notifications", value: "3", detail: "Email, Telegram, webhook" },
      { label: "Security", value: "Strong", detail: "2FA required" }
    ],
    checklist: ["Brand logo", "SMTP", "Webhook alerts", "Admin security"]
  }
};

# DeployPanel

DeployPanel is a self-hosted control panel for agencies, hosting companies, and developers who manage VPS and dedicated servers for their clients.

The buyer installs DeployPanel on their own server and domain, for example `panel.customer-host.com`. Each managed VPS runs the DeployPanel agent. Your business keeps control through a separate license and update service.

## Product Model

- Customer self-hosts the panel on their VPS or dedicated server.
- Customer manages their own clients, websites, databases, SSL, backups, and deployments.
- Each managed server installs a small Go agent.
- Your license server validates activations and controls update access.
- Source access can be sold only in a higher developer license.
- Sample records are disabled by default. Set `DEPLOYPANEL_DEMO_DATA=true` only for a sales demo.

## Repository Layout

```txt
apps/panel          Self-hosted web panel built with Next.js
apps/license-api    Your private license and update API
services/agent      Go server agent installed on managed VPS machines
docs                Product, licensing, and deployment notes
scripts             Installer, migration, release, and signing scripts
```

## MVP Scope

- Server dashboard
- Website and domain management
- SSL status and renewal
- Database management
- Git deployment flow
- Backup status
- Security center
- Client and license-aware business model

## Recommended Runtime

- Node.js 20+
- PostgreSQL 16+
- Redis 7+
- Go 1.22+
- Docker and Docker Compose
- Nginx on managed Linux servers

## Current Development State

Implemented:

- Clickable customer panel routes
- Owner console routes
- Basic owner login/session support
- PostgreSQL-ready license store
- License create/suspend/reactivate actions
- License activation API at `/api/v1/licenses/activate`
- Managed server API at `/api/servers`
- Agent enrollment API at `/api/v1/agents/enroll`
- Agent command proxy at `/api/agent/commands`
- Website API at `/api/websites`
- First real agent operation for `nginx.site.create`
- Database API at `/api/databases`
- First real agent operation for `database.mysql.create`
- SSL API at `/api/ssl`
- Backup API at `/api/backups`
- First real agent operations for `ssl.issue` and `backup.website.run`
- Deployment API at `/api/deployments`
- Client API at `/api/clients`
- Billing API at `/api/billing`
- Cron API at `/api/cron-jobs`
- Agent operation for `deploy.git.run`
- Agent operation for `backup.website.restore`
- Agent operation for `cron.job.create`
- File manager API at `/api/files`
- WordPress install API at `/api/wordpress/install`
- Agent operations for `file.list`, `file.read`, `file.write`, and `wordpress.install`
- DNS API at `/api/dns`
- PHP runtime API at `/api/php`
- Docker API at `/api/docker`
- Monitoring API at `/api/monitoring`
- Malware API at `/api/malware`
- Provider, reseller, and plugin marketplace modules
- Provider APIs at `/api/providers`
- Reseller APIs at `/api/resellers`
- Plugin APIs at `/api/plugins`
- WHMCS bridge at `/api/integrations/whmcs`
- WooCommerce bridge at `/api/integrations/woocommerce`
- Stripe/Razorpay/PayPal checkout request implementations
- Cloudflare DNS API at `/api/cloudflare/dns`
- Client-owned resource filtering in portal stores
- CRUD/action forms for providers, resellers, and plugins
- Client login at `/client/login`
- Release packaging script at `scripts/build-release.sh`
- Migration script at `scripts/apply-migrations.sh`
- Release signing script at `scripts/sign-release.mjs`
- Protected release token endpoints in the private license API
- API access guards for high-risk routes
- Payment checkout and webhook endpoints
- Installer scripts for panel and agent flows

Coding checklist:

- Production migrations runner: implemented with `scripts/apply-migrations.sh`
- Customer panel auth and role guards: implemented
- Server enrollment database flow: implemented
- Billing/provider credential checks: implemented through integration endpoints
- Linux VPS validation of all agent operations: requires live server testing

## Release Flow

Build a package:

```bash
bash scripts/build-release.sh 0.1.0
```

Sign it:

```bash
DEPLOYPANEL_RELEASE_SIGNING_SECRET=long-secret node scripts/sign-release.mjs dist/deploypanel-0.1.0.tar.gz
```

The private license API can issue short-lived release download tokens with:

```txt
POST /v1/releases/download-token
GET /v1/releases/download?token=...
```
- Billing gateway integrations

## Local Preview

```bash
npm install
npm run dev
```

Open:

```txt
http://127.0.0.1:3000
```

## Database Setup

Create PostgreSQL and apply:

```bash
psql "$DEPLOYPANEL_DATABASE_URL" -f database/schema.sql
```

Without `DEPLOYPANEL_DATABASE_URL`, the app uses demo fallback records so the UI still opens.

## Important

DeployPanel should be installed on a VPS or dedicated server, not normal shared hosting. It needs privileged server access for Nginx, SSL, databases, files, firewall, backups, cron jobs, and app deployments.

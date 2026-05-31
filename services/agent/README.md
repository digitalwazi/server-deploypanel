# DeployPanel Agent

The agent runs on each managed VPS or dedicated server. It exposes a small authenticated HTTP API to the customer's DeployPanel instance.

## Current Endpoints

- `GET /health`
- `GET /v1/system/snapshot`
- `POST /v1/commands`

All endpoints require:

```txt
Authorization: Bearer <DEPLOYPANEL_AGENT_SHARED_SECRET>
```

## Environment

```txt
DEPLOYPANEL_AGENT_ADDR=127.0.0.1:7816
DEPLOYPANEL_PANEL_URL=https://panel.customer-domain.com
DEPLOYPANEL_SERVER_ID=srv_123
DEPLOYPANEL_AGENT_SHARED_SECRET=long-random-secret
```

## Build

```bash
go build ./cmd/deploypanel-agent
```

## Production Notes

The first production version should add:

- Signed command envelopes
- Agent enrollment token
- Rotating shared secret
- mTLS option
- Structured audit logs
- Narrow command modules for Nginx, SSL, databases, backups, and deployments

## Command Contract

The initial command endpoint accepts only allowlisted operation names:

```txt
nginx.site.create
nginx.site.disable
ssl.issue
database.mysql.create
backup.website.run
deploy.git.run
service.restart
cron.job.create
security.firewall.allow
```

This starter build includes first execution support for `nginx.site.create`, `database.mysql.create`, `ssl.issue`, `backup.website.run`, `backup.website.restore`, `deploy.git.run`, `cron.job.create`, `file.list`, `file.read`, `file.write`, `wordpress.install`, `php.fpm.restart`, `docker.compose.up`, `docker.compose.down`, `monitoring.check`, and `malware.scan`.
The remaining operations accept the command contract but do not execute Linux changes yet. Production modules should validate params, write backups, execute the narrow operation, and return structured logs.

## Nginx Site Create

Required params:

```json
{
  "operation": "nginx.site.create",
  "target": "example.com",
  "params": {
    "domain": "example.com",
    "documentRoot": "/var/www/example.com/public",
    "appType": "php",
    "phpVersion": "8.3"
  },
  "dryRun": false
}
```

The agent:

- Validates the domain.
- Requires document roots to stay inside `/var/www`.
- Creates the document root.
- Backs up an existing Nginx config if present.
- Writes a controlled Nginx server block.
- Enables the site by symlink.
- Runs `nginx -t`.
- Requests `systemctl reload nginx`.

## MySQL Database Create

Required params:

```json
{
  "operation": "database.mysql.create",
  "target": "client_site_db",
  "params": {
    "databaseName": "client_site_db",
    "databaseUser": "client_site_user",
    "databasePassword": "long-random-password"
  },
  "dryRun": false
}
```

The agent:

- Validates database and user names.
- Requires a password with at least 12 characters.
- Creates the database with `utf8mb4`.
- Creates a localhost user.
- Grants privileges on that database only.

Set `DEPLOYPANEL_MYSQL_DEFAULTS_FILE=/root/.my.cnf` if the MySQL client should use a defaults file for admin credentials.

## SSL Issue

Required params:

```json
{
  "operation": "ssl.issue",
  "target": "example.com",
  "params": {
    "domain": "example.com",
    "email": "admin@example.com",
    "wildcard": "false",
    "forceHttps": "true"
  },
  "dryRun": false
}
```

The agent uses `certbot certonly --nginx` and reloads Nginx after success.

## Website Backup

Required params:

```json
{
  "operation": "backup.website.run",
  "target": "example.com",
  "params": {
    "domain": "example.com",
    "documentRoot": "/var/www/example.com/public",
    "kind": "full"
  },
  "dryRun": false
}
```

The agent creates a tar.gz archive under `DEPLOYPANEL_BACKUP_DIR`, defaulting to `/var/backups/deploypanel`.

## Backup Restore

Restores an archive from `DEPLOYPANEL_BACKUP_DIR` to a `/var/www/...` document root. The agent creates a pre-restore archive first.

## Git Deploy

Required params:

```json
{
  "operation": "deploy.git.run",
  "target": "example.com",
  "params": {
    "domain": "example.com",
    "repository": "https://github.com/user/repo.git",
    "branch": "main",
    "documentRoot": "/var/www/example.com/public",
    "buildCommand": "npm run build"
  },
  "dryRun": false
}
```

The agent validates the repo URL, fetches or clones into `DEPLOYPANEL_RELEASE_DIR`, optionally runs a safe build command, and rsyncs files into the document root.

## Cron Job Create

Writes a controlled cron file to `DEPLOYPANEL_CRON_DIR`, defaulting to `/etc/cron.d`.

## File Manager

File operations are restricted to `/var/www`. Inline reads/writes are capped to 512 KB.

## WordPress Install

Uses WP-CLI from the document root:

- `wp core download`
- `wp config create`
- `wp core install`

The server must have WP-CLI, PHP, and database credentials ready.

## Docker Apps

Docker Compose operations are restricted to compose files under `/opt/deploypanel/apps`.

## Monitoring And Malware

`monitoring.check` reports core service statuses. `malware.scan` uses `clamscan` and restricts scan paths to `/var/www`.

# Initial Database Model

Use PostgreSQL for the customer self-hosted panel.

## Customer Panel Tables

- users
- roles
- sessions
- teams
- clients
- servers
- server_agents
- websites
- domains
- ssl_certificates
- databases
- database_users
- deployments
- deployment_logs
- backups
- backup_jobs
- cron_jobs
- firewall_rules
- activity_logs
- license_cache
- settings

## Your Private License API Tables

- customers
- purchases
- licenses
- license_activations
- license_checks
- releases
- release_artifacts
- download_tokens
- support_entitlements

## Rule

Never store customer website files, customer database credentials, or buyer client data inside your private license API.

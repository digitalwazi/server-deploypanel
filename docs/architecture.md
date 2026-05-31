# Architecture

## Components

### Self-Hosted Panel

The panel is installed by the buyer on their own VPS or dedicated server.

Responsibilities:

- User login
- Client management
- Server list
- Website workflows
- Billing settings
- License status
- Dashboard and logs
- Agent communication

### Server Agent

The agent is installed on every managed Linux server.

Responsibilities:

- Report CPU, RAM, disk, uptime, services, and OS
- Manage Nginx site configs
- Manage PHP-FPM versions
- Manage SSL certificates
- Manage databases
- Run deployments
- Run backups
- Stream logs
- Apply firewall changes

### Your License API

This is not shipped as part of the normal customer installation.

Responsibilities:

- Activate license keys
- Issue signed license tokens
- Serve update manifests
- Gate release downloads
- Track license limits

## Communication

```txt
Customer browser
  -> Customer's DeployPanel
  -> Managed server agent

Customer's DeployPanel
  -> Your license API
```

Agent communication should use HTTPS, an enrollment token, and a rotating shared secret. Later versions can use mTLS.

## Data Ownership

Customer data remains inside the customer's self-hosted DeployPanel database. Your license API should store only licensing metadata, not client website data.

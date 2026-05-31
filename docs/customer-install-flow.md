# Customer Install Flow

This is the sales and installation flow for a buyer who purchases DeployPanel.

## Buyer Flow

1. Buyer purchases a license from your website.
2. Your system creates a license key.
3. Buyer downloads the DeployPanel installer.
4. Buyer runs the installer on their VPS or dedicated server.
5. Installer asks for:
   - Panel domain
   - Admin email
   - License key
   - Database password
6. Panel activates with your license API at `/api/v1/licenses/activate`.
7. Buyer logs in at their own domain.
8. Buyer connects managed VPS machines by installing the agent.

## Example

```txt
Buyer domain: panel.abchosting.com
License key: DP-XXXX-XXXX
Managed server 1: 139.59.42.18
Managed server 2: 65.21.88.10
```

The buyer's clients log in to `panel.abchosting.com`. They do not log in to your website.

## Your Owner Environment

Your owner/license manager needs:

```txt
DEPLOYPANEL_DATABASE_URL=postgres://...
DEPLOYPANEL_JWT_SECRET=long-random-secret
DEPLOYPANEL_LICENSE_SIGNING_SECRET=long-random-secret
DEPLOYPANEL_OWNER_EMAIL=owner@example.com
DEPLOYPANEL_OWNER_PASSWORD=strong-password
```

Then open:

```txt
/owner/licenses
```

Generate a license, then give the buyer the installer command.

## What You Keep

You keep:

- License API
- Download server
- Update server
- Payment account
- Customer account area
- Documentation and support portal

The buyer keeps:

- Their panel database
- Their clients
- Their servers
- Their website files
- Their billing data, unless they use your optional hosted billing later

## Managed Server Enrollment Flow

1. Buyer opens `/servers`.
2. Buyer creates a server record.
3. Panel creates a 24-hour enrollment token.
4. Buyer runs:

```bash
curl -fsSL https://get.deploypanel.com/agent.sh | sudo bash -s -- --panel https://panel.customer.com --token ENROLL_TOKEN
```

5. Agent calls:

```txt
POST https://panel.customer.com/api/v1/agents/enroll
```

6. Panel validates token and returns:

```json
{
  "status": "enrolled",
  "serverId": "srv_id",
  "sharedSecret": "agent-secret"
}
```

7. Agent stores the secret in `/etc/deploypanel/agent.env` and starts the systemd service.

## What To Ship

For normal customers, ship:

- Built panel package
- Docker Compose files
- Installer scripts
- Compiled agent binary
- Migration files
- Documentation

Do not ship:

- Your private license API source
- Your signing secrets
- Your release automation keys
- Your customer database

## Update Flow

1. Customer panel checks your update manifest.
2. Your license API confirms update access.
3. Customer downloads the signed release package.
4. Installer backs up database and files.
5. Installer applies update.
6. Panel reports new version.

Always keep rollback support for failed updates.

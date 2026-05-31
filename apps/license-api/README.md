# DeployPanel License API

This app represents your private license and update service. Do not ship this API as part of the regular customer self-hosted package.

## Responsibilities

- Activate license keys
- Bind license keys to domains and server fingerprints
- Return signed license tokens
- Check server and client limits
- Serve update manifests
- Gate release downloads

## Demo

Set a signing secret:

```bash
export DEPLOYPANEL_LICENSE_SIGNING_SECRET="replace-with-a-long-secret"
```

Start the API:

```bash
npm --workspace apps/license-api run dev
```

Demo license key:

```txt
DP-DEMO-AGENCY
```

## Production Storage

Replace the in-memory demo map with PostgreSQL tables:

- licenses
- activations
- license_checks
- release_channels
- release_artifacts
- customers

Store only licensing metadata. Do not store the buyer's client website data.

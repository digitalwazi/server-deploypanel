# Licensing Strategy

You should not sell DeployPanel as a simple zip file with no control. Sell it as self-hosted software with license activation and update access.

## Recommended Licenses

### Regular License

- One business or one domain
- Limited number of managed servers
- Updates for one year
- No resale rights
- Compiled agent only

### Agency License

- More managed servers
- Client accounts enabled
- White-label branding
- Priority support
- Updates for one year

### Developer License

- Source code access
- Highest price
- No resale rights unless explicitly sold as a separate reseller agreement
- Support only for unmodified core builds

## Keep Control After Sale

Keep these services under your domain:

- License activation
- Update manifest
- Release downloads
- Security announcements
- Optional plugin marketplace
- Protected release downloads

Self-hosted customer panels should call your license API for:

- First activation
- Periodic license checks
- Allowed server count
- Allowed client count
- Update eligibility
- White-label permission

Default activation endpoint:

```txt
POST https://licenses.yourdomain.com/api/v1/licenses/activate
```

Release download flow:

```txt
POST https://licenses.yourdomain.com/v1/releases/download-token
GET  https://licenses.yourdomain.com/v1/releases/download?token=...
```

Download tokens should be short-lived and tied to a license key plus artifact.

## Anti-Abuse Notes

No licensing system is impossible to crack if the buyer has full source access. The practical goal is to make legitimate buying easier than piracy.

Use:

- Signed license tokens
- Domain binding
- Server fingerprint binding
- Update access checks
- Compiled Go agent
- Separate developer license for source access

Avoid:

- Hardcoded secrets in customer code
- Blocking the whole panel instantly if one license check fails
- Sending private customer server data to your license server

The panel should continue working for a short grace period if your license server is temporarily unavailable.

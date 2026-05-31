# Security Baseline

DeployPanel manages real servers, so security must be designed from the beginning.

## Panel

- Require strong admin password
- Add two-factor authentication
- Store passwords with Argon2id or bcrypt
- Use role-based permissions
- Log every privileged action
- Encrypt sensitive integration tokens
- Rate-limit login and API endpoints
- Use short-lived session tokens
- Require API access guards on mutating routes
- Record audit logs for privileged actions

## Agent

- Bind to localhost or private network by default where possible
- Require enrollment token
- Verify signed commands
- Allow only known operations
- Keep a full audit log
- Do not expose shell execution directly through the public API
- Run privileged tasks through narrow internal commands

## License Checks

- Use signed license responses
- Cache the last good license status
- Allow a grace period
- Do not send customer secrets or website data to the license server
- Sign release artifacts and issue short-lived download tokens

## Server Operations

- Prefer generated Nginx config templates over arbitrary config writing
- Validate domains before issuing SSL
- Create per-site Linux users later for isolation
- Backup before destructive operations
- Show rollback options for deployments

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  two_factor_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE clients (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  email text,
  password_hash text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX clients_email_unique ON clients (email) WHERE email IS NOT NULL;

CREATE TABLE servers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  public_ip inet NOT NULL,
  provider text,
  region text,
  os_name text,
  status text NOT NULL DEFAULT 'pending',
  max_websites integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE server_agents (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  server_id uuid NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  version text NOT NULL,
  endpoint_url text NOT NULL,
  fingerprint text,
  shared_secret_hash text,
  last_seen_at timestamptz,
  status text NOT NULL DEFAULT 'enrolling',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (server_id, fingerprint)
);

CREATE TABLE server_enrollment_tokens (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  server_id uuid NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE websites (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  server_id uuid NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  primary_domain text NOT NULL,
  app_type text NOT NULL DEFAULT 'php',
  document_root text NOT NULL,
  php_version text,
  node_version text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (server_id, primary_domain)
);

CREATE TABLE domains (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  hostname text NOT NULL,
  kind text NOT NULL DEFAULT 'alias',
  force_https boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (website_id, hostname)
);

CREATE TABLE ssl_certificates (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'lets_encrypt',
  common_name text NOT NULL,
  expires_at timestamptz,
  auto_renew boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE databases (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  server_id uuid NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  website_id uuid REFERENCES websites(id) ON DELETE SET NULL,
  engine text NOT NULL DEFAULT 'mysql',
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (server_id, name)
);

CREATE TABLE deployments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  website_id uuid NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'github',
  repository text NOT NULL,
  branch text NOT NULL DEFAULT 'main',
  build_command text,
  start_command text,
  status text NOT NULL DEFAULT 'pending',
  deployed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE deployment_logs (
  id bigserial PRIMARY KEY,
  deployment_id uuid NOT NULL REFERENCES deployments(id) ON DELETE CASCADE,
  stream text NOT NULL DEFAULT 'stdout',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE backup_jobs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  website_id uuid REFERENCES websites(id) ON DELETE CASCADE,
  schedule text NOT NULL DEFAULT 'daily',
  destination text NOT NULL DEFAULT 'local',
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE backups (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  backup_job_id uuid REFERENCES backup_jobs(id) ON DELETE SET NULL,
  website_id uuid REFERENCES websites(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'full',
  status text NOT NULL DEFAULT 'pending',
  size_bytes bigint,
  storage_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cron_jobs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  server_id uuid REFERENCES servers(id) ON DELETE SET NULL,
  website_id uuid REFERENCES websites(id) ON DELETE CASCADE,
  name text NOT NULL,
  schedule text NOT NULL,
  command text NOT NULL,
  run_user text NOT NULL DEFAULT 'root',
  status text NOT NULL DEFAULT 'active',
  last_run_at timestamptz,
  next_run_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE activity_logs (
  id bigserial PRIMARY KEY,
  actor_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text,
  target_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE hosting_plans (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  price_cents integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  website_limit integer NOT NULL DEFAULT 1,
  storage_mb integer NOT NULL DEFAULT 1024,
  bandwidth_gb integer NOT NULL DEFAULT 100,
  database_limit integer NOT NULL DEFAULT 1,
  email_limit integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE client_subscriptions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES hosting_plans(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'active',
  renews_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE invoices (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  invoice_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'draft',
  currency text NOT NULL DEFAULT 'USD',
  amount_cents integer NOT NULL DEFAULT 0,
  due_date date,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE payment_gateways (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider text NOT NULL UNIQUE,
  enabled boolean NOT NULL DEFAULT false,
  public_key text,
  secret_ref text,
  webhook_secret_ref text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE dns_records (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  domain text NOT NULL,
  type text NOT NULL,
  name text NOT NULL,
  value text NOT NULL,
  ttl integer NOT NULL DEFAULT 300,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (domain, type, name, value)
);

CREATE TABLE resellers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  package_name text NOT NULL,
  clients integer NOT NULL DEFAULT 0,
  servers integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE plugins (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  version text NOT NULL DEFAULT '0.1.0',
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE license_cache (
  id boolean PRIMARY KEY DEFAULT true,
  license_key text NOT NULL,
  status text NOT NULL,
  plan text,
  max_servers integer NOT NULL DEFAULT 0,
  max_clients integer NOT NULL DEFAULT 0,
  white_label boolean NOT NULL DEFAULT false,
  last_checked_at timestamptz,
  grace_until timestamptz,
  signed_token text,
  CONSTRAINT single_license_cache_row CHECK (id = true)
);

CREATE TABLE owner_customers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  email text,
  company text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE owner_licenses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id uuid NOT NULL REFERENCES owner_customers(id) ON DELETE CASCADE,
  license_key text NOT NULL UNIQUE,
  plan text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  activated_domain text,
  max_servers integer NOT NULL DEFAULT 1,
  max_clients integer NOT NULL DEFAULT 10,
  white_label boolean NOT NULL DEFAULT false,
  updates_until date NOT NULL,
  signed_token text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE owner_license_activations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  license_id uuid NOT NULL REFERENCES owner_licenses(id) ON DELETE CASCADE,
  activated_domain text NOT NULL,
  server_fingerprint text NOT NULL,
  ip_address inet,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (license_id, server_fingerprint)
);

CREATE TABLE owner_releases (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  version text NOT NULL UNIQUE,
  channel text NOT NULL DEFAULT 'stable',
  artifact_url text NOT NULL,
  checksum_sha256 text,
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

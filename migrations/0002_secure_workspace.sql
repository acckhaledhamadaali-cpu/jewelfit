PRAGMA foreign_keys = ON;

CREATE TABLE tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  specialist_id TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','specialist')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT,
  FOREIGN KEY (specialist_id) REFERENCES specialists(id) ON DELETE RESTRICT,
  UNIQUE(tenant_id, email)
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE setup_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  completed_at TEXT
);
INSERT INTO setup_state (id, completed_at) VALUES (1, NULL);

CREATE TABLE login_attempts (
  email_key TEXT NOT NULL,
  ip_key TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at INTEGER NOT NULL,
  locked_until INTEGER,
  PRIMARY KEY (email_key, ip_key)
);

ALTER TABLE companies ADD COLUMN tenant_id TEXT REFERENCES tenants(id);
ALTER TABLE specialists ADD COLUMN tenant_id TEXT REFERENCES tenants(id);
ALTER TABLE devices ADD COLUMN tenant_id TEXT REFERENCES tenants(id);

CREATE INDEX idx_users_tenant_email ON users(tenant_id, email);
CREATE INDEX idx_sessions_user_expiry ON sessions(user_id, expires_at);
CREATE INDEX idx_companies_tenant ON companies(tenant_id);
CREATE INDEX idx_specialists_tenant ON specialists(tenant_id);
CREATE INDEX idx_devices_tenant ON devices(tenant_id);
CREATE INDEX idx_login_attempts_lock ON login_attempts(locked_until);

CREATE UNIQUE INDEX idx_users_email_global ON users(email);
CREATE INDEX idx_audit_actor ON audit_log(actor_user_id, created_at);

CREATE UNIQUE INDEX idx_companies_tenant_name ON companies(tenant_id, name COLLATE NOCASE);

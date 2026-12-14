PRAGMA foreign_keys = ON;

CREATE TABLE companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE specialists (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT,
  UNIQUE(company_id, email)
);

CREATE TABLE devices (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  device_name TEXT NOT NULL,
  manufacturer TEXT,
  model TEXT NOT NULL,
  serial_number TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','maintenance')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT,
  UNIQUE(company_id, serial_number)
);

CREATE TABLE device_specialist_assignments (
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  specialist_id TEXT NOT NULL,
  assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
  unassigned_at TEXT,
  assigned_by TEXT,
  FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE RESTRICT,
  FOREIGN KEY (specialist_id) REFERENCES specialists(id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX one_active_specialist_per_device
ON device_specialist_assignments(device_id) WHERE unassigned_at IS NULL;

CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  actor_user_id TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  metadata_json TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT
);

CREATE INDEX idx_specialists_company ON specialists(company_id);
CREATE INDEX idx_devices_company ON devices(company_id);
CREATE INDEX idx_assignments_specialist ON device_specialist_assignments(specialist_id);
CREATE INDEX idx_audit_company_created ON audit_log(company_id, created_at);

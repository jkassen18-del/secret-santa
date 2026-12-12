-- Secret Santa schema for Cloudflare D1 (SQLite). Idempotent: safe to re-run.
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  -- Only one organiser account can ever exist: a second insert violates this UNIQUE.
  singleton INTEGER NOT NULL DEFAULT 1 CHECK (singleton = 1) UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS admins_email_lower_uq ON admins(lower(email));

CREATE TABLE IF NOT EXISTS lists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  admin_id TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('random','rigged')),
  public_slug TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS lists_admin_created_idx ON lists(admin_id, created_at DESC);

CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  reveal_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (list_id, id)
);
CREATE UNIQUE INDEX IF NOT EXISTS participants_list_name_lower_uq ON participants(list_id, lower(name));
CREATE INDEX IF NOT EXISTS participants_list_idx ON participants(list_id);

CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  giver_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (giver_id <> receiver_id),
  UNIQUE (list_id, giver_id),
  UNIQUE (list_id, receiver_id),
  FOREIGN KEY (list_id, giver_id) REFERENCES participants(list_id, id) ON DELETE CASCADE,
  FOREIGN KEY (list_id, receiver_id) REFERENCES participants(list_id, id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS assignments_list_idx ON assignments(list_id);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  admin_id TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS sessions_admin_idx ON sessions(admin_id);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  key_hash TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0)
);

-- Apply once to each Neon environment using the Neon SQL Editor.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS admins (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),email text NOT NULL,password_hash text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS admins_email_lower_uq ON admins(lower(email));
CREATE TABLE IF NOT EXISTS app_settings (key text PRIMARY KEY,value text NOT NULL,updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS lists (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name varchar(80) NOT NULL,admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,mode text NOT NULL CHECK(mode IN('random','rigged')),public_slug varchar(48) NOT NULL UNIQUE,created_at timestamptz NOT NULL DEFAULT now(),revoked_at timestamptz);
CREATE INDEX IF NOT EXISTS lists_admin_created_idx ON lists(admin_id,created_at DESC);
CREATE TABLE IF NOT EXISTS participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  name varchar(80) NOT NULL,
  reveal_token varchar(64) NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT participants_list_id_id_uq UNIQUE(list_id,id)
);
CREATE UNIQUE INDEX IF NOT EXISTS participants_list_name_lower_uq ON participants(list_id,lower(name));
CREATE INDEX IF NOT EXISTS participants_list_idx ON participants(list_id);
CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  giver_id uuid NOT NULL,
  receiver_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT assignments_no_self CHECK(giver_id<>receiver_id),
  CONSTRAINT assignments_giver_uq UNIQUE(list_id,giver_id),
  CONSTRAINT assignments_receiver_uq UNIQUE(list_id,receiver_id),
  CONSTRAINT assignments_giver_same_list_fk FOREIGN KEY(list_id,giver_id) REFERENCES participants(list_id,id) ON DELETE CASCADE,
  CONSTRAINT assignments_receiver_same_list_fk FOREIGN KEY(list_id,receiver_id) REFERENCES participants(list_id,id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS assignments_list_idx ON assignments(list_id);
CREATE TABLE IF NOT EXISTS sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,token_hash varchar(64) NOT NULL UNIQUE,expires_at timestamptz NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS sessions_admin_idx ON sessions(admin_id);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS auth_rate_limits (key_hash varchar(64) PRIMARY KEY,window_started_at timestamptz NOT NULL,attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0));

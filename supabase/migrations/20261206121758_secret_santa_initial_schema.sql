CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS admins_email_lower_uq ON public.admins(lower(email));

CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(80) NOT NULL,
  admin_id uuid NOT NULL REFERENCES public.admins(id) ON DELETE CASCADE,
  mode text NOT NULL CHECK(mode IN ('random','rigged')),
  public_slug varchar(48) NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE INDEX IF NOT EXISTS lists_admin_created_idx ON public.lists(admin_id,created_at DESC);

CREATE TABLE IF NOT EXISTS public.participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  name varchar(80) NOT NULL,
  reveal_token varchar(64) NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT participants_list_id_id_uq UNIQUE(list_id,id)
);
CREATE UNIQUE INDEX IF NOT EXISTS participants_list_name_lower_uq ON public.participants(list_id,lower(name));
CREATE INDEX IF NOT EXISTS participants_list_idx ON public.participants(list_id);

CREATE TABLE IF NOT EXISTS public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  giver_id uuid NOT NULL,
  receiver_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT assignments_no_self CHECK(giver_id<>receiver_id),
  CONSTRAINT assignments_giver_uq UNIQUE(list_id,giver_id),
  CONSTRAINT assignments_receiver_uq UNIQUE(list_id,receiver_id),
  CONSTRAINT assignments_giver_same_list_fk FOREIGN KEY(list_id,giver_id) REFERENCES public.participants(list_id,id) ON DELETE CASCADE,
  CONSTRAINT assignments_receiver_same_list_fk FOREIGN KEY(list_id,receiver_id) REFERENCES public.participants(list_id,id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS assignments_list_idx ON public.assignments(list_id);

CREATE TABLE IF NOT EXISTS public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES public.admins(id) ON DELETE CASCADE,
  token_hash varchar(64) NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_admin_idx ON public.sessions(admin_id);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON public.sessions(expires_at);

CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
  key_hash varchar(64) PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0)
);

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.admins, public.app_settings, public.lists, public.participants, public.assignments, public.sessions, public.auth_rate_limits FROM anon, authenticated;
GRANT ALL ON TABLE public.admins, public.app_settings, public.lists, public.participants, public.assignments, public.sessions, public.auth_rate_limits TO service_role;

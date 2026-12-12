-- Christmas draw settings and participant tools.
ALTER TABLE lists ADD COLUMN budget_amount INTEGER;
ALTER TABLE lists ADD COLUMN currency TEXT NOT NULL DEFAULT 'ZAR';
ALTER TABLE lists ADD COLUMN event_date TEXT;
ALTER TABLE lists ADD COLUMN wishlist_enabled INTEGER NOT NULL DEFAULT 1 CHECK (wishlist_enabled IN (0,1));
ALTER TABLE lists ADD COLUMN tracker_enabled INTEGER NOT NULL DEFAULT 1 CHECK (tracker_enabled IN (0,1));
ALTER TABLE assignments ADD COLUMN gift_status TEXT NOT NULL DEFAULT 'not_started' CHECK (gift_status IN ('not_started','shopping','wrapped','ready'));
ALTER TABLE assignments ADD COLUMN gift_status_updated_at TEXT;
CREATE TABLE IF NOT EXISTS participant_wishlists (
  participant_id TEXT PRIMARY KEY REFERENCES participants(id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS assignments_gift_status_idx ON assignments(list_id,gift_status);

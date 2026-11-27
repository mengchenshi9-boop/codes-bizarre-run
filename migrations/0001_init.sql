-- Codes Bizarre Run's own storage.
-- The shapes are the ones the owner's Studio inbox and data view read:
-- one row per contact message, one row per event the pages report.

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT,
  created_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_contact_created ON shipsite_contact_messages (created_at);

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT,
  path TEXT,
  props TEXT,
  occurred_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_events_occurred ON shipsite_events (occurred_at);
CREATE INDEX IF NOT EXISTS idx_events_name ON shipsite_events (name);

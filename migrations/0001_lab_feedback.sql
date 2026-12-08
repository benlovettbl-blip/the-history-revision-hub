-- Research Labs Strict Zero-PII Tap-Only Feedback & Experiment Ballot
-- Zero IP addresses, zero User-Agent strings, zero cookies/user IDs, zero free-text columns.

CREATE TABLE IF NOT EXISTS lab_feedback_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  lab_id TEXT NOT NULL,
  case_id TEXT NOT NULL DEFAULT '',
  verdict TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  role TEXT NOT NULL DEFAULT 'unspecified',
  viewport_class TEXT NOT NULL DEFAULT 'desktop'
);

CREATE INDEX IF NOT EXISTS idx_lab_feedback_lab_created
  ON lab_feedback_events (lab_id, created_at DESC);

CREATE TABLE IF NOT EXISTS lab_experiment_votes (
  proposal_id TEXT PRIMARY KEY,
  votes INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

INSERT OR IGNORE INTO lab_experiment_votes (proposal_id, votes) VALUES
  ('forgery_detector', 0),
  ('archival_map_diff', 0),
  ('diplomatic_crisis_sim', 0),
  ('oral_viva_examiner', 0),
  ('witness_timeline_clash', 0);

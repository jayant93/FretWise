-- fretwise schema — multi-user edition
-- Run `npm run reset` whenever this file changes.

PRAGMA foreign_keys = ON;
PRAGMA journal_mode  = WAL;

-- ── Users (Google OAuth) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           INTEGER PRIMARY KEY,
  google_id    TEXT    NOT NULL UNIQUE,
  email        TEXT    NOT NULL,
  display_name TEXT    NOT NULL,
  avatar_url   TEXT,
  plan         TEXT    NOT NULL DEFAULT 'free',   -- 'free' | 'pro'
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  last_seen_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- ── Curriculum (shared — same for all users) ─────────────────
CREATE TABLE IF NOT EXISTS weeks (
  id            INTEGER PRIMARY KEY,
  week_number   INTEGER NOT NULL UNIQUE,
  month         INTEGER NOT NULL,
  phase         TEXT    NOT NULL,
  title         TEXT    NOT NULL,
  theme         TEXT    NOT NULL,
  description   TEXT    NOT NULL,
  goals_json    TEXT    NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS lessons (
  id                  INTEGER PRIMARY KEY,
  week_id             INTEGER NOT NULL REFERENCES weeks(id) ON DELETE CASCADE,
  day_number          INTEGER NOT NULL,
  day_of_week         INTEGER NOT NULL,
  title               TEXT    NOT NULL,
  focus               TEXT    NOT NULL,
  warmup_json         TEXT    NOT NULL,
  technique_json      TEXT    NOT NULL,
  theory_json         TEXT    NOT NULL,
  application_json    TEXT    NOT NULL,
  duration_minutes    INTEGER NOT NULL DEFAULT 45,
  UNIQUE(week_id, day_of_week)
);

CREATE INDEX IF NOT EXISTS idx_lessons_day_number ON lessons(day_number);

-- ── Practice sessions — scoped per user ──────────────────────
CREATE TABLE IF NOT EXISTS practice_sessions (
  id               INTEGER PRIMARY KEY,
  user_id          INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  lesson_id        INTEGER          REFERENCES lessons(id)  ON DELETE SET NULL,
  practiced_on     TEXT    NOT NULL,
  duration_minutes INTEGER NOT NULL,
  bpm_achieved     INTEGER,
  self_rating      INTEGER,
  techniques_json  TEXT    NOT NULL DEFAULT '[]',
  notes            TEXT,
  completed        INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ps_user_id      ON practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ps_practiced_on ON practice_sessions(practiced_on);
CREATE INDEX IF NOT EXISTS idx_ps_lesson_id    ON practice_sessions(lesson_id);

-- ── Techniques reference (shared) ────────────────────────────
CREATE TABLE IF NOT EXISTS techniques (
  id          INTEGER PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS technique_progress (
  id            INTEGER PRIMARY KEY,
  technique_id  INTEGER NOT NULL REFERENCES techniques(id)         ON DELETE CASCADE,
  session_id    INTEGER NOT NULL REFERENCES practice_sessions(id)  ON DELETE CASCADE,
  bpm           INTEGER,
  notes         TEXT,
  UNIQUE(technique_id, session_id)
);

-- ── Per-user settings (KV) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key     TEXT    NOT NULL,
  value   TEXT    NOT NULL,
  PRIMARY KEY (user_id, key)
);

-- One row per visit to a page (open), match (play), error (bug) or broken connection (drop).
CREATE TABLE ev (
  id TEXT PRIMARY KEY, k TEXT NOT NULL, t INTEGER NOT NULL, who TEXT NOT NULL, g TEXT NOT NULL,
  s REAL NOT NULL DEFAULT 0, d INTEGER NOT NULL DEFAULT 0, m TEXT, p INTEGER, l TEXT, c INTEGER NOT NULL DEFAULT 0, w TEXT, n INTEGER, x INTEGER, q TEXT,
  e TEXT, f TEXT, o INTEGER, v TEXT, dev TEXT, os TEXT, inst INTEGER, lang TEXT
) WITHOUT ROWID;
CREATE INDEX ev_t ON ev (t);
-- Phones left out of the numbers, such as your own test phones.
CREATE TABLE skip (who TEXT PRIMARY KEY);
-- Wrong passwords, kept for 15 minutes to slow down guessing.
CREATE TABLE tries (a TEXT NOT NULL, t INTEGER NOT NULL);

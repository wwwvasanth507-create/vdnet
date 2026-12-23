-- Optional Cloudflare D1 schema for storing contact form submissions.
-- Apply with:
--   npx wrangler d1 execute vdnet-contact --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS contact_submissions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  topic TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  country TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_created_at
  ON contact_submissions (created_at DESC);

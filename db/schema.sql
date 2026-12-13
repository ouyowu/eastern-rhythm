-- Run once against the Neon database (psql "$DATABASE_URL" -f db/schema.sql). Safe to re-run.
-- Unsubscribing deletes the row: nothing about a person is kept after they leave.
CREATE TABLE IF NOT EXISTS subscribers (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email            text NOT NULL UNIQUE,          -- lower-cased
  lang             text NOT NULL,                 -- 'zh-Hant' | 'en'
  time_zone        text NOT NULL,                 -- where the subscriber lives now: decides "Monday 8 am"
  birth            jsonb NOT NULL,                -- BirthInput + cityId, needed to recompute each week
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active')),
  token            text NOT NULL UNIQUE,          -- in confirm and unsubscribe links
  created_at       timestamptz NOT NULL DEFAULT now(),
  confirm_sent_at  timestamptz NOT NULL DEFAULT now(),
  confirmed_at     timestamptz,
  last_sent_week   date,                          -- local Monday of the last weekly email
  daily            boolean NOT NULL DEFAULT false, -- also wants the daily colour + almanac email (opt-in)
  last_sent_day    date                           -- local date of the last daily email
);
CREATE INDEX IF NOT EXISTS subscribers_active ON subscribers (status, last_sent_week);
-- Columns added after the first deploy (no-ops on a new database).
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS daily boolean NOT NULL DEFAULT false;
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS last_sent_day date;

-- One reading per chart + week + language, shared by the result page and the weekly email.
-- No birth data: the key is a hash of the derived reading input.
CREATE TABLE IF NOT EXISTS readings (
  key         text PRIMARY KEY,                  -- sha256 of the ReadingInput
  week_start  date NOT NULL,
  reading     jsonb,                             -- NULL: failed validation 3 times; not tried again
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- New readings started from the result page, for the per-visitor and daily limits.
CREATE TABLE IF NOT EXISTS reading_starts (
  ip_hash  text NOT NULL,                        -- sha256 of the IP; '*' counts everyone per day
  bucket   timestamptz NOT NULL,                 -- start of the hour (per IP) or the UTC day ('*')
  count    int NOT NULL,
  PRIMARY KEY (ip_hash, bucket)
);

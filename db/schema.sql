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
  last_sent_week   date                           -- local Monday of the last weekly email
);
CREATE INDEX IF NOT EXISTS subscribers_active ON subscribers (status, last_sent_week);

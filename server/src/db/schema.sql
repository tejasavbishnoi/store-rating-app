-- =============================================================
--  StoreRate — database schema (PostgreSQL 13+)
--  Idempotent: safe to run multiple times.
-- =============================================================

-- Roles are a closed set, so an ENUM keeps bad values out at the DB level.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'USER', 'OWNER');
  END IF;
END
$$;

-- -------------------------------------------------------------
--  users — every account (admins, normal users, store owners)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL       PRIMARY KEY,
  name          VARCHAR(60)  NOT NULL CHECK (char_length(name) BETWEEN 20 AND 60),
  email         VARCHAR(255) NOT NULL,
  address       VARCHAR(400) NOT NULL,
  password_hash TEXT         NOT NULL,
  role          user_role    NOT NULL DEFAULT 'USER',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Case-insensitive uniqueness: "A@x.com" and "a@x.com" are the same account.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_uq ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS users_role_idx ON users (role);

-- -------------------------------------------------------------
--  stores — each store can have at most one owner (and an owner
--  owns at most one store, enforced by the UNIQUE on owner_id)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stores (
  id         SERIAL       PRIMARY KEY,
  name       VARCHAR(60)  NOT NULL CHECK (char_length(name) BETWEEN 20 AND 60),
  email      VARCHAR(255) NOT NULL,
  address    VARCHAR(400) NOT NULL,
  owner_id   INTEGER      UNIQUE REFERENCES users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS stores_email_lower_uq ON stores (LOWER(email));

-- -------------------------------------------------------------
--  ratings — one rating per (user, store); editing = UPSERT
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ratings (
  id         SERIAL      PRIMARY KEY,
  user_id    INTEGER     NOT NULL REFERENCES users (id)  ON DELETE CASCADE,
  store_id   INTEGER     NOT NULL REFERENCES stores (id) ON DELETE CASCADE,
  rating     SMALLINT    NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT ratings_user_store_uq UNIQUE (user_id, store_id)
);

-- The UNIQUE above already indexes (user_id, store_id); this one speeds up
-- "all ratings for a store" (averages, owner dashboard).
CREATE INDEX IF NOT EXISTS ratings_store_idx ON ratings (store_id);

-- -------------------------------------------------------------
--  Keep updated_at fresh automatically
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_set_updated_at   ON users;
DROP TRIGGER IF EXISTS stores_set_updated_at  ON stores;
DROP TRIGGER IF EXISTS ratings_set_updated_at ON ratings;

CREATE TRIGGER users_set_updated_at   BEFORE UPDATE ON users   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER stores_set_updated_at  BEFORE UPDATE ON stores  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER ratings_set_updated_at BEFORE UPDATE ON ratings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

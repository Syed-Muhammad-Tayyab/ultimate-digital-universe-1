-- ─────────────────────────────────────────────────────────────
--  Ultimate Digital Universe — PostgreSQL schema
--  Developed by Syed Muhammad Tayyab
--  Idempotent: safe to run on every deploy.
-- ─────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS users (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(80)  NOT NULL,
  email          VARCHAR(160) NOT NULL UNIQUE,
  password_hash  TEXT         NOT NULL,
  role           VARCHAR(20)  NOT NULL DEFAULT 'user'
                 CHECK (role IN ('user','editor','admin','superadmin')),
  avatar_url     TEXT,
  bio            VARCHAR(280),
  theme          VARCHAR(20)  NOT NULL DEFAULT 'light-orange',
  is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
  last_login_at  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(80)  NOT NULL,
  slug            VARCHAR(90)  NOT NULL UNIQUE,
  tagline         VARCHAR(160),
  description     TEXT,
  icon            VARCHAR(40)  NOT NULL DEFAULT 'Sparkles',
  color           VARCHAR(9)   NOT NULL DEFAULT '#8b5cf6',
  image_url       TEXT,
  image_credit    VARCHAR(160),
  is_visible      BOOLEAN      NOT NULL DEFAULT TRUE,
  display_order   INTEGER      NOT NULL DEFAULT 0,
  seo_title       VARCHAR(160),
  seo_description VARCHAR(300),
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subcategories (
  id             SERIAL PRIMARY KEY,
  category_id    INTEGER      NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name           VARCHAR(80)  NOT NULL,
  slug           VARCHAR(90)  NOT NULL,
  description    TEXT,
  is_visible     BOOLEAN      NOT NULL DEFAULT TRUE,
  display_order  INTEGER      NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  UNIQUE (category_id, slug)
);
CREATE INDEX IF NOT EXISTS idx_sub_category ON subcategories(category_id);

CREATE TABLE IF NOT EXISTS resources (
  id                 SERIAL PRIMARY KEY,
  name               VARCHAR(120) NOT NULL,
  slug               VARCHAR(140) NOT NULL UNIQUE,
  short_description  VARCHAR(300) NOT NULL,
  overview           TEXT,
  category_id        INTEGER      NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  subcategory_id     INTEGER      REFERENCES subcategories(id) ON DELETE SET NULL,
  also_in            INTEGER[]    NOT NULL DEFAULT '{}',   -- extra subcategory ids
  platforms          TEXT[]       NOT NULL DEFAULT '{}',
  pricing            VARCHAR(20)  NOT NULL DEFAULT 'free'
                     CHECK (pricing IN ('free','paid','freemium','open-source')),
  website_url        TEXT         NOT NULL,
  download_url       TEXT,
  docs_url           TEXT,
  logo_url           TEXT,
  screenshots        TEXT[]       NOT NULL DEFAULT '{}',
  tags               TEXT[]       NOT NULL DEFAULT '{}',
  is_featured        BOOLEAN      NOT NULL DEFAULT FALSE,
  is_trending        BOOLEAN      NOT NULL DEFAULT FALSE,
  is_editors_choice  BOOLEAN      NOT NULL DEFAULT FALSE,
  status             VARCHAR(12)  NOT NULL DEFAULT 'published' CHECK (status IN ('published','draft')),
  popularity_boost   INTEGER      NOT NULL DEFAULT 0,
  views              INTEGER      NOT NULL DEFAULT 0,
  clicks             INTEGER      NOT NULL DEFAULT 0,
  link_status        VARCHAR(12)  NOT NULL DEFAULT 'unknown' CHECK (link_status IN ('unknown','ok','broken')),
  link_status_detail VARCHAR(200),
  last_verified_at   TIMESTAMPTZ,
  created_by         INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_res_category ON resources(category_id);
CREATE INDEX IF NOT EXISTS idx_res_sub ON resources(subcategory_id);
CREATE INDEX IF NOT EXISTS idx_res_also_in ON resources USING GIN (also_in);
CREATE INDEX IF NOT EXISTS idx_res_platforms ON resources USING GIN (platforms);
CREATE INDEX IF NOT EXISTS idx_res_name_trgm ON resources USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_res_desc_trgm ON resources USING GIN (short_description gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_res_created ON resources(created_at DESC);

CREATE TABLE IF NOT EXISTS resource_daily_stats (
  resource_id  INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  day          DATE    NOT NULL,
  views        INTEGER NOT NULL DEFAULT 0,
  clicks       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (resource_id, day)
);
CREATE INDEX IF NOT EXISTS idx_stats_day ON resource_daily_stats(day);

CREATE TABLE IF NOT EXISTS click_events (
  id           BIGSERIAL PRIMARY KEY,
  resource_id  INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  user_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
  link_type    VARCHAR(12) NOT NULL DEFAULT 'website',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_click_created ON click_events(created_at);

CREATE TABLE IF NOT EXISTS favorites (
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id  INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, resource_id)
);

CREATE TABLE IF NOT EXISTS recently_viewed (
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id  INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  viewed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, resource_id)
);

CREATE TABLE IF NOT EXISTS collections (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name         VARCHAR(80) NOT NULL,
  description  VARCHAR(300),
  is_public    BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured  BOOLEAN NOT NULL DEFAULT FALSE,
  cover_url    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collection_items (
  collection_id INTEGER NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  resource_id   INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  position      INTEGER NOT NULL DEFAULT 0,
  added_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, resource_id)
);

CREATE TABLE IF NOT EXISTS reports (
  id           SERIAL PRIMARY KEY,
  resource_id  INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  user_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reason       VARCHAR(30) NOT NULL CHECK (reason IN ('broken-link','wrong-info','malware','other')),
  details      VARCHAR(1000),
  email        VARCHAR(160),
  status       VARCHAR(12) NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','dismissed')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS submissions (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name         VARCHAR(120) NOT NULL,
  website_url  TEXT NOT NULL,
  download_url TEXT,
  category_id  INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  pricing      VARCHAR(20),
  platforms    TEXT[] NOT NULL DEFAULT '{}',
  description  VARCHAR(1000) NOT NULL,
  email        VARCHAR(160),
  status       VARCHAR(12) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  admin_note   VARCHAR(500),
  resource_id  INTEGER REFERENCES resources(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id           SERIAL PRIMARY KEY,
  email        VARCHAR(160) NOT NULL UNIQUE,
  status       VARCHAR(14) NOT NULL DEFAULT 'subscribed' CHECK (status IN ('subscribed','unsubscribed')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(80) NOT NULL,
  email        VARCHAR(160) NOT NULL,
  subject      VARCHAR(160) NOT NULL,
  message      VARCHAR(4000) NOT NULL,
  status       VARCHAR(10) NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','archived')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS search_logs (
  id            BIGSERIAL PRIMARY KEY,
  query         VARCHAR(160) NOT NULL,
  results_count INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_search_created ON search_logs(created_at);

CREATE TABLE IF NOT EXISTS settings (
  key         VARCHAR(40) PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id          BIGSERIAL PRIMARY KEY,
  user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action      VARCHAR(40) NOT NULL,
  entity      VARCHAR(30) NOT NULL,
  entity_id   INTEGER,
  summary     VARCHAR(300),
  ip          VARCHAR(64),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);

-- v4: tidy generated overviews where the subcategory has the same name as the resource
UPDATE resources SET overview = replace(overview, name || ' is listed under ' || name || ' in ', name || ' is listed in ')
  WHERE position(name || ' is listed under ' || name || ' in ' in overview) > 0;

-- v5: official brand colour per resource (tints the logo tile)
ALTER TABLE resources ADD COLUMN IF NOT EXISTS brand_color VARCHAR(9);

-- v6: theme = mode × accent, stored as "light-orange"; site default is light + orange
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_theme_check;
ALTER TABLE users ALTER COLUMN theme TYPE VARCHAR(20);
UPDATE users SET theme = CASE theme WHEN 'orange' THEN 'light-orange' WHEN 'light' THEN 'light-violet' WHEN 'dark' THEN 'dark-orange' ELSE theme END
  WHERE theme NOT LIKE '%-%';
ALTER TABLE users ALTER COLUMN theme SET DEFAULT 'light-orange';
UPDATE users SET theme = 'light-orange' WHERE theme !~ '^(light|dark)-(orange|violet|aurora|ocean|emerald|rose|crimson|indigo|sky|lime|gold|teal)$';
ALTER TABLE users ADD CONSTRAINT users_theme_check
  CHECK (theme ~ '^(light|dark)-(orange|violet|aurora|ocean|emerald|rose|crimson|indigo|sky|lime|gold|teal)$');
UPDATE settings SET value = jsonb_build_object('defaultMode', 'light', 'defaultAccent', 'orange')
  WHERE key = 'theme' AND NOT (value ? 'defaultAccent');

-- v6: store links from Game Setups are logged as "store:<id>"
ALTER TABLE click_events ALTER COLUMN link_type TYPE VARCHAR(24);

-- The users table: one row for each user.
CREATE TABLE users (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  first_name TEXT NOT NULL CHECK (first_name <> ''),
  last_name  TEXT NOT NULL CHECK (last_name <> ''),
  -- Emails must be in small letters, so Ann@x.com and ann@x.com can't both exist.
  email      TEXT NOT NULL UNIQUE CHECK (email <> '' AND email = lower(email)),
  role       TEXT NOT NULL CHECK (role IN ('admin', 'viewer', 'graduate')),
  -- Soft delete sets the status to 'inactive'. The row stays in the table.
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'pending', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

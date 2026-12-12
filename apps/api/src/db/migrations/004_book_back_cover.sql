-- Optional back cover image shown on the reader's final leaf.

ALTER TABLE books ADD COLUMN IF NOT EXISTS back_cover_url TEXT;
